#!/usr/bin/env python3
"""
commit_helper.py v4 - HEURISTICA, SEMPRE en-US, SEMPRE COM SUGESTAO.
Sem IA. So Python local.
Preserva o corpo e o trailer Version-Bump fornecidos por um agente, validando o trailer.

Regra fixa: commits SEMPRE em en-US.
- Tu escreves em portugues: "mexi no login" -> ele grava "feat(auth): add Login component"
- Tu escreves em en-GB: "fix colour behaviour" -> ele grava "fix: fix color behavior"
- Tu escreves em en-US: deixa como esta, so limpa.

Ele NUNCA grava commit em portugues. Se nao souber traduzir, usa uma
sugestao generica em en-US, nunca deixa vazio e nunca deixa em portugues.

Protecao: se confianca >=80 corrige sozinho, se <80 deixa sugestoes em en-US
como comentario no editor + no terminal. Nunca ficas sem NADA.
"""

import re
import subprocess
import sys
from pathlib import Path
from collections import Counter

if __package__:
    from .release_recommendation import (
        has_version_bump_trailer,
        version_bump_from_messages,
    )
else:
    from release_recommendation import (
        has_version_bump_trailer,
        version_bump_from_messages,
    )

# --- Dicionario PT -> en-US (as frases que tu mais usas) ---
PT_TO_EN_US = [
    (r"^mexi no (.*)", r"update \1"),
    (r"^mexi em (.*)", r"update \1"),
    (r"^mexi (.*)", r"update \1"),
    (r"^atualizar coisas", "update code"),
    (r"^atualizar (.*)", r"update \1"),
    (r"^atualizei (.*)", r"update \1"),
    (r"^corrigir botao", "fix button behavior"),
    (r"^corrigir o botao", "fix button behavior"),
    (r"^corrigir (.*)", r"fix \1"),
    (r"^corrigi (.*)", r"fix \1"),
    (r"^adicionar (.*)", r"add \1"),
    (r"^adicionei (.*)", r"add \1"),
    (r"^criar (.*)", r"add \1"),
    (r"^criei (.*)", r"add \1"),
    (r"^melhorar (.*)", r"improve \1"),
    (r"^melhorei (.*)", r"improve \1"),
    (r"^limpar (.*)", r"clean up \1"),
    (r"^limpei (.*)", r"clean up \1"),
    (r"^remover (.*)", r"remove \1"),
    (r"^removi (.*)", r"remove \1"),
    (r"^apagar (.*)", r"remove \1"),
    (r"^apaguei (.*)", r"remove \1"),
    (r"^mudar (.*)", r"change \1"),
    (r"^mudei (.*)", r"change \1"),
    (r"^organizar (.*)", r"organize \1"),
    (r"^arrumar (.*)", r"organize \1"),
    (r"^consertar (.*)", r"fix \1"),
    (r"^login", "login"),
    (r"^registo", "registration"),
    (r"^registro", "registration"),
    (r"^senha", "password"),
    (r"^botao", "button"),
    (r"^botão", "button"),
    (r"^pagina", "page"),
    (r"^página", "page"),
    (r"^componente", "component"),
]

# Palavras PT soltas -> en-US
PT_WORDS = {
    "login": "login", "senha": "password", "botao": "button", "botão": "button",
    "pagina": "page", "página": "page", "componente": "component",
    "registo": "registration", "registro": "registration",
    "cor": "color", "favorito": "favorite", "utilizador": "user", "usuario": "user",
    "ficheiro": "file", "arquivo": "file", "ecra": "screen", "tela": "screen",
}

# en-GB -> en-US (ortografia)
GB_TO_US = {
    "behaviour": "behavior", "colour": "color", "favourite": "favorite",
    "organise": "organize", "organised": "organized", "realise": "realize",
    "centre": "center", "licence": "license", "cheque": "check",
    "cancelled": "canceled", "travelling": "traveling", "grey": "gray",
    "analyse": "analyze", "catalogue": "catalog", "programme": "program",
    "metre": "meter", "litre": "liter", "defence": "defense",
}

def to_en_us(text: str) -> str:
    """Converte qualquer texto para en-US simples. Nunca devolve portugues."""
    t = text.strip()
    low = t.lower()
    # 1. Frases PT completas
    for pat, rep in PT_TO_EN_US:
        if re.match(pat, low):
            t = re.sub(pat, rep, low)
            low = t.lower()
            break
    # 2. Palavras PT soltas
    words = t.split()
    out_words = []
    for w in words:
        clean = w.strip(".,!?:;").lower()
        if clean in PT_WORDS:
            out_words.append(PT_WORDS[clean])
        else:
            out_words.append(w)
    t = " ".join(out_words)
    # 3. en-GB -> en-US
    for gb, us in GB_TO_US.items():
        t = re.sub(r"\b" + gb + r"\b", us, t, flags=re.I)
    # 4. Se ainda tiver acentos / caracteres PT obvious, cai para generico en-US
    if re.search(r"[áàâãéêíóôõúç]", t.lower()):
        # Tenta manter o sentido: se tem "login" mantem login, senao generico
        if "login" in t.lower():
            t = "update login"
        elif "button" in t.lower() or "bot" in t.lower():
            t = "fix button behavior"
        else:
            t = "update code"
    # 5. Limpeza final en-US: primeira letra minuscula, sem ponto final, max 72
    t = t.strip().strip(".").strip()
    if not t:
        t = "update code"
    t = t[0].lower() + t[1:]
    if len(t) > 72:
        t = t[:69].rsplit(" ", 1)[0] + "..."
    return t

def clean_desc(raw_msg: str) -> str:
    # Tira tipo antigo se houver
    msg = re.sub(r"^(feat|fix|chore|docs|style|refactor|test)(\([^)]+\))?:\s*", "", raw_msg.strip(), flags=re.I)
    return to_en_us(msg)

def run_git(args):
    try:
        return subprocess.check_output(["git"] + args, text=True, stderr=subprocess.DEVNULL).strip()
    except Exception:
        return ""

def get_staged():
    out = run_git(["diff", "--cached", "--name-status"])
    added, deleted, modified = [], [], []
    for line in out.splitlines():
        parts = line.split("\t")
        if len(parts) < 2:
            continue
        s, p = parts[0], parts[1]
        if s.startswith("A"):
            added.append(p)
        elif s.startswith("D"):
            deleted.append(p)
        else:
            modified.append(p)
    return added, deleted, modified

def scope_of_file(path: str) -> str:
    p = path.lower()
    if "login" in p or "register" in p or "auth" in p or "supabase" in p:
        return "auth"
    if "components/ui" in p:
        return "ui"
    if p.startswith(".github/") or p in (".depcheckrc", "knip.json", ".gitattributes", ".versionrc.json", "vite.config.js", "eslint.config.js"):
        return "config"
    if p.endswith(".md"):
        return "docs"
    if p.endswith(".css"):
        return "style"
    if "components" in p:
        return "components"
    if "pages" in p or "app" in p:
        return "app"
    return "general"

def build_suggestions(raw_msg: str):
    """Sempre devolve (principal, sugestoes, confianca, motivo) em en-US. Nunca vazio."""
    added, deleted, modified = get_staged()
    all_files = added + deleted + modified

    if not all_files:
        desc = clean_desc(raw_msg)
        primary = f"chore: {desc}"
        return primary, [primary, "chore: update code"], 30, "no staged files - generic en-US suggestion"

    # Se ja esta em en-US profissional, mantem (mas garante en-US)
    m = re.match(r"^(feat|fix|chore|docs|style|refactor|test)(\([^)]+\))?:\s*(.+)", raw_msg.strip())
    if m:
        desc_en = to_en_us(m.group(3))
        scope = m.group(2)
        primary = f"{m.group(1)}{f'({scope})' if scope else ''}: {desc_en}"
        return primary, [primary], 100, "already professional, converted to en-US"

    scopes = [scope_of_file(f) for f in all_files]
    counts = Counter(scopes)
    unique = list(counts.keys())
    n = len(all_files)

    if n > 10 or len(unique) >= 3:
        typ = "feat" if added else "chore"
        scope_list = ", ".join(sorted(unique))
        primary = f"{typ}: update {n} files across {scope_list}"
        desc = clean_desc(raw_msg)
        return primary, [primary, f"{typ}: update multiple areas", f"split into 2 commits: 1) {typ}({counts.most_common(1)[0][0]}): ...  2) {typ}({counts.most_common(2)[-1][0]}): ...", f"{typ}: {desc}"], 65, f"many files ({n}) in {len(unique)} areas - generic honest en-US suggestion"

    if all(f.endswith(".md") for f in all_files):
        primary = f"docs: {clean_desc(raw_msg)}"
        return primary, [primary, "docs: update documentation"], 95, "only .md files"
    if all(s == "config" or f in ("package.json", "yarn.lock") for f, s in zip(all_files, scopes)):
        primary = f"chore(config): {clean_desc(raw_msg)}"
        return primary, [primary, f"chore: {clean_desc(raw_msg)}"], 90, "only config"
    if all(f.endswith(".css") for f in all_files):
        primary = f"style: {clean_desc(raw_msg)}"
        return primary, [primary], 90, "only CSS"
    if len(unique) == 1:
        scope = unique[0]
        desc = clean_desc(raw_msg)
        low = raw_msg.lower()
        if added and all(f.startswith("src/") for f in added):
            primary = f"feat({scope}): {desc}"
            return primary, [primary, f"feat: {desc}"], 90, f"new file in {scope}"
        if deleted:
            primary = f"refactor({scope}): {desc}"
            return primary, [primary], 85, f"deleted file in {scope}"
        if any(w in low for w in ["corrig", "fix", "bug", "erro", "error"]):
            primary = f"fix({scope}): {desc}"
            return primary, [primary, f"fix: {desc}"], 85, "fix + single scope"
        primary = f"fix({scope}): {desc}"
        return primary, [primary, f"fix: {desc}", f"chore: {desc}"], 70, "single scope, unclear message - suggestion in en-US"

    desc = clean_desc(raw_msg)
    scope_list = ", ".join(sorted(unique))
    typ = "feat" if added else "fix"
    primary = f"{typ}: {desc}"
    return primary, [primary, f"{typ}: update {n} files across {scope_list}", f"split into 2 commits: 1) {typ}({unique[0]}): ...  2) {typ}({unique[1]}): ..."], 65, f"2 areas ({scope_list}) - generic en-US + split suggestion"

def split_commit_message(content: str):
    lines = [line.rstrip() for line in content.splitlines() if not line.lstrip().startswith("#")]
    while lines and not lines[0].strip():
        lines.pop(0)
    while lines and not lines[-1].strip():
        lines.pop()
    if not lines:
        return "", ""
    return lines[0].strip(), "\n".join(lines[1:]).strip()

def write_commit_message(msg_file: Path, title: str, body: str, comments: str = ""):
    parts = [title]
    if body:
        parts.append(body)
    if comments:
        parts.append(comments)
    msg_file.write_text("\n\n".join(parts) + "\n", encoding="utf-8")

def main():
    if len(sys.argv) >= 2 and Path(sys.argv[1]).exists() and "COMMIT_EDITMSG" in sys.argv[1]:
        msg_file = Path(sys.argv[1])
        content = msg_file.read_text(encoding="utf-8", errors="ignore")
        raw_title, body = split_commit_message(content)
        full_message = "\n\n".join(part for part in (raw_title, body) if part)
        if not raw_title:
            return
        try:
            version_bump_from_messages(full_message)
        except ValueError as exc:
            print(f"[commit] ERROR: {exc}", file=sys.stderr)
            raise SystemExit(2) from exc
        if raw_title.lower().startswith("merge") or "[skip version]" in full_message.lower() or "[reset-version]" in full_message.lower():
            return
        if not has_version_bump_trailer(full_message):
            body = "\n\n".join(part for part in (body, "Version-Bump: auto") if part)
        primary, suggestions, conf, motivo = build_suggestions(raw_title)
        if conf >= 80:
            write_commit_message(msg_file, primary, body)
            print(f"[commit] Fixed to en-US ({conf}% - {motivo}): '{raw_title}' -> '{primary}'")
        else:
            comment = "\n".join([f"# Suggestion {i+1} (en-US): {s}" for i, s in enumerate(suggestions)])
            comment += f"\n# Confidence: {conf}% - {motivo}"
            write_commit_message(msg_file, raw_title, body, "# --- Auto suggestions in en-US (copy one) ---\n" + comment)
            print(f"[commit] Low confidence {conf}% - {motivo}. Not auto-fixed.")
            print("[commit] Suggestions in en-US (also in editor):")
            for i, s in enumerate(suggestions, 1):
                print(f"  {i}. {s}")
        return
    raw_msg = " ".join(sys.argv[1:]) if len(sys.argv) > 1 else input("What did you change? Write however you want: ")
    primary, suggestions, conf, motivo = build_suggestions(raw_msg)
    print(f"\nConfidence: {conf}% - {motivo}")
    print("Suggestions in en-US (never empty):")
    for i, s in enumerate(suggestions, 1):
        print(f"  {i}. {s}")

if __name__ == "__main__":
    main()
