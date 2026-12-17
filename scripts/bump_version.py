#!/usr/bin/env python3
"""
bump_version.py v4 - usa uma recomendacao explicita do agente ou, sem ela, analisa o DIFF.

Como decide:
1. [reset-version] no commit OU reset=true no Actions -> 0.0.0
2. O trailer Version-Bump: patch|minor|major tem prioridade; vence o bump mais forte
   declarado nos commits desde a ultima tag. Version-Bump: auto usa o fallback abaixo.
3. Sem trailer, usa as regras estruturais existentes:
   MAJOR (quebra) se:
   - Apagaste um arquivo em src/
   - Removeste um export (ex: export function Login foi apagado)
   - Subiste uma dependencia maior (ex: react 19 -> 20) no package.json
   MINOR (coisa nova) se:
   - Criaste um arquivo novo em src/
   - Adicionaste um export novo
   - Adicionaste uma dependencia nova no package.json
   PATCH (resto) se:
   - So mudaste linhas dentro de arquivos que ja existiam
   - So mudaste README, CSS, texto, etc.

Sem trailer, a decisao automatica depende do diff; com trailer, usa a recomendacao explicita.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

if __package__:
    from .release_recommendation import version_bump_from_messages
else:
    from release_recommendation import version_bump_from_messages

ROOT = Path(__file__).resolve().parent.parent
PKG_PATH = ROOT / "package.json"
README_PATH = ROOT / "README.md"
VERSION_JS_PATH = ROOT / "src" / "version.js"
RESET_TOKENS = ["[reset-version]", "[version-reset]", "[reset version]"]

def run_git(args):
    try:
        return subprocess.check_output(["git"] + args, text=True, stderr=subprocess.DEVNULL).strip()
    except Exception:
        return ""

def get_last_tag():
    return run_git(["describe", "--tags", "--abbrev=0"])

def get_commits_log():
    tag = get_last_tag()
    if tag:
        return run_git(["log", f"{tag}..HEAD", "--format=%B%x00"])
    return run_git(["log", "--format=%B%x00"])

def get_changed_files():
    tag = get_last_tag()
    rng = f"{tag}..HEAD" if tag else "HEAD"
    out = run_git(["diff", "--name-status", rng])
    added, deleted, modified = [], [], []
    for line in out.splitlines():
        parts = line.split("\t")
        if len(parts) < 2:
            continue
        status, path = parts[0], parts[1]
        if status.startswith("A"):
            added.append(path)
        elif status.startswith("D"):
            deleted.append(path)
        else:
            modified.append(path)
    return added, deleted, modified

def get_exports(ref: str, path: str):
    # ref = tag ou HEAD. Se nao houver tag, volta vazio.
    if not ref:
        return set()
    try:
        content = subprocess.check_output(["git", "show", f"{ref}:{path}"], text=True, stderr=subprocess.DEVNULL)
    except Exception:
        return set()
    # Apanha: export function X, export const X, export default, export { X }
    names = set(re.findall(r"export\s+(?:default\s+)?(?:function|const|let|var|class)\s+([A-Za-z0-9_]+)", content))
    names |= set(re.findall(r"export\s*\{([^}]+)\}", content)[0].split(",") if "export {" in content else [])
    # Limpa espacos
    return {n.strip().split(" as ")[0].strip() for n in names if n.strip()}

def get_pkg_deps(ref: str):
    if not ref:
        return {}
    try:
        content = subprocess.check_output(["git", "show", f"{ref}:package.json"], text=True, stderr=subprocess.DEVNULL)
        pkg = json.loads(content)
        deps = {}
        deps.update(pkg.get("dependencies", {}))
        deps.update(pkg.get("devDependencies", {}))
        return deps
    except Exception:
        return {}

def decide_by_diff():
    tag = get_last_tag()
    added, deleted, modified = get_changed_files()
    print(f"[version] Arquivos novos: {added}")
    print(f"[version] Arquivos apagados: {deleted}")
    print(f"[version] Arquivos alterados: {modified}")

    agent_bump = version_bump_from_messages(get_commits_log())
    if agent_bump:
        print(f"[version] Version-Bump trailer: {agent_bump}")
        return agent_bump

    # 1. MAJOR: apagou arquivo em src/
    src_deleted = [f for f in deleted if f.startswith("src/")]
    if src_deleted:
        print(f"[version] MAJOR: apagaste arquivo(s) em src/: {src_deleted}")
        return "major"

    # 2. MAJOR: removeu export
    if tag:
        for f in modified:
            if f.startswith("src/") and (f.endswith(".jsx") or f.endswith(".js")):
                old_exp = get_exports(tag, f)
                new_exp = get_exports("HEAD", f)
                removed = old_exp - new_exp
                if removed:
                    print(f"[version] MAJOR: removeste export(s) em {f}: {removed}")
                    return "major"

    # 3. MAJOR: subiu versao maior de dependencia (ex: ^19 -> ^20)
    if tag:
        old_deps = get_pkg_deps(tag)
        new_deps = get_pkg_deps("HEAD")
        for name, new_v in new_deps.items():
            old_v = old_deps.get(name)
            if old_v and old_v != new_v:
                # Extrai numero maior: ^19.3.1 -> 19
                m_old = re.search(r"(\d+)\.", old_v)
                m_new = re.search(r"(\d+)\.", new_v)
                if m_old and m_new and m_old.group(1) != m_new.group(1):
                    print(f"[version] MAJOR: dependencia {name} subiu de {old_v} para {new_v}")
                    return "major"

    # 4. MINOR: criou arquivo novo em src/
    src_added = [f for f in added if f.startswith("src/")]
    if src_added:
        print(f"[version] MINOR: criaste arquivo(s) novo(s) em src/: {src_added}")
        return "minor"

    # 5. MINOR: adicionou export novo
    if tag:
        for f in modified:
            if f.startswith("src/") and (f.endswith(".jsx") or f.endswith(".js")):
                old_exp = get_exports(tag, f)
                new_exp = get_exports("HEAD", f)
                added_exp = new_exp - old_exp
                if added_exp:
                    print(f"[version] MINOR: adicionaste export(s) em {f}: {added_exp}")
                    return "minor"

    # 6. MINOR: adicionou dependencia nova
    if tag:
        old_deps = get_pkg_deps(tag)
        new_deps = get_pkg_deps("HEAD")
        new_names = set(new_deps) - set(old_deps)
        if new_names:
            print(f"[version] MINOR: adicionaste dependencia(s): {new_names}")
            return "minor"

    # 7. PATCH: resto - so mudaste dentro do que ja existia
    print("[version] PATCH: so mudaste dentro de arquivos que ja existiam")
    return "patch"

def bump(version: str, kind: str) -> str:
    try:
        major, minor, patch = [int(x) for x in version.strip().split(".")]
    except Exception:
        major, minor, patch = 0, 0, 0
    if kind == "major":
        return f"{major + 1}.0.0"
    if kind == "minor":
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"

def load_version() -> str:
    return json.loads(PKG_PATH.read_text(encoding="utf-8")).get("version", "0.0.0")

def save_version(new_version: str):
    pkg = json.loads(PKG_PATH.read_text(encoding="utf-8"))
    pkg["version"] = new_version
    PKG_PATH.write_text(json.dumps(pkg, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    VERSION_JS_PATH.parent.mkdir(parents=True, exist_ok=True)
    VERSION_JS_PATH.write_text(f'// Gerado automaticamente por scripts/bump_version.py\n// Nao edites a mao.\nexport const APP_VERSION = "{new_version}";\n', encoding="utf-8")
    if README_PATH.exists():
        readme = README_PATH.read_text(encoding="utf-8")
        version_labels = ("Current version:", "Versão atual:", "Versao atual:")
        version_label = next(
            (
                label for label in version_labels
                if re.search(rf"^{re.escape(label)}", readme, flags=re.MULTILINE)
            ),
            None,
        )
        if version_label:
            readme = re.sub(
                rf"^{re.escape(version_label)}.*$",
                f"{version_label} {new_version}",
                readme,
                count=1,
                flags=re.MULTILINE,
            )
        else:
            readme = f"Current version: {new_version}\n\n" + readme
        README_PATH.write_text(readme, encoding="utf-8")
    print(f"[version] Salvo: {new_version}")

def main():
    if "--reset" in sys.argv:
        print("[version] RESET -> 0.0.0")
        save_version("0.0.0")
        print("NEW_VERSION=0.0.0")
        return
    if "--check" in sys.argv:
        print(f"Versao atual: {load_version()}")
        return

    current = load_version()
    log = get_commits_log()
    last_msg = run_git(["log", "-1", "--pretty=%B"])

    if "[skip version]" in last_msg.lower():
        print("[version] Ja e bump automatico. Nada a fazer.")
        print(f"NEW_VERSION={current}")
        return

    if any(t.lower() in (log + "\n" + last_msg).lower() for t in RESET_TOKENS):
        print("[version] Token [reset-version] encontrado -> 0.0.0")
        save_version("0.0.0")
        print("NEW_VERSION=0.0.0")
        return

    try:
        kind = decide_by_diff()
    except ValueError as exc:
        print(f"[version] ERROR: {exc}", file=sys.stderr)
        raise SystemExit(2) from exc
    new_version = bump(current, kind)
    print(f"[version] Decisao: {kind} | {current} -> {new_version}")
    save_version(new_version)
    print(f"NEW_VERSION={new_version}")

if __name__ == "__main__":
    main()
