"""Parse release recommendations supplied in commit-message trailers."""

import re

VERSION_BUMP_PATTERN = re.compile(r"Version-Bump:\s*(.*?)", re.IGNORECASE)
VERSION_BUMP_PRIORITY = {"patch": 1, "minor": 2, "major": 3}


def version_bump_values(messages: str) -> list[str]:
    """Return valid Version-Bump footer values from commit messages."""
    values = []
    for message in messages.split("\0"):
        footer = []
        for line in reversed(message.rstrip().splitlines()):
            if not line.strip():
                if footer:
                    break
                continue
            if re.fullmatch(r"[A-Za-z0-9-]+:\s*.*", line):
                footer.append(line)
            else:
                break

        for line in footer:
            match = VERSION_BUMP_PATTERN.fullmatch(line)
            if not match:
                continue
            value = match.group(1).lower()
            if value not in VERSION_BUMP_PRIORITY and value != "auto":
                raise ValueError(
                    f"Invalid Version-Bump trailer value {value!r}; expected auto, patch, minor, or major."
                )
            values.append(value)
    return values


def has_version_bump_trailer(messages: str) -> bool:
    return bool(version_bump_values(messages))


def version_bump_from_messages(messages: str) -> str | None:
    """Return the strongest explicit bump, or None for auto/no trailer."""
    bumps = [
        value
        for value in version_bump_values(messages)
        if value in VERSION_BUMP_PRIORITY
    ]
    if not bumps:
        return None
    return max(bumps, key=VERSION_BUMP_PRIORITY.__getitem__)
