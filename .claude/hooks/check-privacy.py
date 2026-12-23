#!/usr/bin/env python3
"""개인정보 자동 검사 훅.

Claude가 파일을 고치거나(Edit) 새로 쓸 때(Write)마다 실행된다.
고친 파일 안에 전화번호·이메일·주민번호·비밀번호/키 같은 정보가 있으면
경고를 띄우고, Claude에게도 알려서 확인하게 한다.
(파일을 막거나 지우지는 않는다. 알려주기만 한다.)
"""
import json
import re
import sys
from pathlib import Path

# 검사 규칙: (이름, 찾을 모양)
RULES = [
    ("휴대전화 번호", re.compile(r"01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}")),
    ("이메일 주소", re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")),
    ("주민등록번호", re.compile(r"\b\d{6}[-\s]?[1-4]\d{6}\b")),
    ("비밀번호/키 값", re.compile(
        r"(?i)(password|passwd|pwd|비밀번호|secret|api[_-]?key|token)\s*[:=]\s*['\"]?[^\s'\"]{4,}")),
    ("API 키 모양", re.compile(r"\b(sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36})\b")),
]

# 예시용이라 괜찮은 값 (경고하지 않음)
SAFE = re.compile(r"(?i)(example\.(com|org)|test\.com|noreply|010-?0000-?0000|010-?1234-?5678|your[_-]?(password|key)|\*{3,}|x{4,})")

# 검사하지 않을 파일
SKIP_SUFFIX = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".pdf", ".zip", ".ico", ".svg", ".lock"}
SKIP_NAME = {"check-privacy.py"}


def mask(text: str) -> str:
    """화면에 다시 노출되지 않게 앞 3글자만 남기고 가린다."""
    return text[:3] + "*" * max(len(text) - 3, 3)


def main() -> None:
    try:
        data = json.load(sys.stdin)
    except Exception:
        return
    path = (data.get("tool_input") or {}).get("file_path")
    if not path:
        return
    p = Path(path)
    if p.suffix.lower() in SKIP_SUFFIX or p.name in SKIP_NAME or not p.is_file():
        return
    if p.stat().st_size > 2_000_000:
        return
    try:
        lines = p.read_text(encoding="utf-8").splitlines()
    except Exception:
        return

    found = []
    for no, line in enumerate(lines, 1):
        for name, rx in RULES:
            for m in rx.finditer(line):
                if SAFE.search(m.group(0)):
                    continue
                found.append(f"  - {no}번째 줄: {name} ({mask(m.group(0))})")

    if found:
        msg = (
            f"[개인정보 검사] {p.name} 에서 개인정보로 보이는 내용 {len(found)}건을 찾았습니다.\n"
            + "\n".join(found[:20])
            + ("\n  ...(이하 생략)" if len(found) > 20 else "")
            + "\n의도한 내용이 아니라면 지우거나 예시 값으로 바꿔 주세요."
        )
        print(msg, file=sys.stderr)
        sys.exit(2)  # 2 = Claude에게 경고 내용을 전달


if __name__ == "__main__":
    main()
