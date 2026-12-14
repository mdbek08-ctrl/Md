"""Agentning o'z asboblari: fayllar, dasturlar, brauzer, PowerShell, quvvat boshqaruvi.

Har bir asbobda `risk` bor:
  "safe"    — tasdiqsiz bajariladi (faqat o'qish)
  "confirm" — Telegram orqali "Ha / Yo'q" tasdig'i so'raladi
"""
from __future__ import annotations

import fnmatch
import os
import platform
import shutil
import subprocess
import sys
import webbrowser
from datetime import datetime
from pathlib import Path

import psutil

IS_WIN = sys.platform == "win32"
HOME = Path.home()

MAX_READ_CHARS = 60_000
MAX_LIST = 300

# Fayl yuborish uchun navbat (bot shu ro'yxatdagi fayllarni Telegramga jo'natadi).
outbox: list[Path] = []


def _p(path: str) -> Path:
    path = os.path.expandvars(os.path.expanduser(path.strip().strip('"')))
    aliases = {
        "desktop": HOME / "Desktop", "ish stoli": HOME / "Desktop",
        "downloads": HOME / "Downloads", "yuklanmalar": HOME / "Downloads",
        "documents": HOME / "Documents", "hujjatlar": HOME / "Documents",
        "pictures": HOME / "Pictures", "rasmlar": HOME / "Pictures",
        "music": HOME / "Music", "videos": HOME / "Videos",
    }
    if path.lower() in aliases:
        return aliases[path.lower()]
    p = Path(path)
    return p if p.is_absolute() else HOME / p


def _size(n: float) -> str:
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if n < 1024:
            return f"{n:.0f} {unit}" if unit == "B" else f"{n:.1f} {unit}"
        n /= 1024
    return f"{n:.1f} PB"


# ---------------------------------------------------------------- asboblar


def list_dir(path: str) -> str:
    p = _p(path)
    if not p.exists():
        return f"Topilmadi: {p}"
    lines = [f"Papka: {p}"]
    entries = sorted(p.iterdir(), key=lambda e: (not e.is_dir(), e.name.lower()))
    for e in entries[:MAX_LIST]:
        try:
            if e.is_dir():
                lines.append(f"[papka] {e.name}")
            else:
                st = e.stat()
                mtime = datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")
                lines.append(f"{e.name}  ({_size(st.st_size)}, {mtime})")
        except OSError:
            lines.append(f"{e.name}  (ruxsat yo'q)")
    if len(entries) > MAX_LIST:
        lines.append(f"... yana {len(entries) - MAX_LIST} ta")
    return "\n".join(lines)


def find_files(pattern: str, root: str = "~", limit: int = 50) -> str:
    base = _p(root)
    found = []
    pat = pattern.lower()
    if not any(ch in pat for ch in "*?["):
        pat = f"*{pat}*"
    skip = {"appdata", "$recycle.bin", "windows", "node_modules", ".git", "program files", "programdata"}
    for dirpath, dirnames, filenames in os.walk(base):
        dirnames[:] = [d for d in dirnames if d.lower() not in skip and not d.startswith(".")]
        for name in filenames + dirnames:
            if fnmatch.fnmatch(name.lower(), pat):
                found.append(str(Path(dirpath) / name))
                if len(found) >= limit:
                    return "\n".join(found) + f"\n(birinchi {limit} ta natija)"
    return "\n".join(found) if found else f"'{pattern}' bo'yicha hech narsa topilmadi ({base} ichida)."


def read_file(path: str) -> str:
    p = _p(path)
    if not p.is_file():
        return f"Fayl topilmadi: {p}"
    suffix = p.suffix.lower()
    if suffix == ".docx":
        try:
            import docx  # python-docx

            text = "\n".join(par.text for par in docx.Document(str(p)).paragraphs)
        except Exception as e:  # noqa: BLE001
            return f"Word faylni o'qib bo'lmadi: {e}"
    elif suffix == ".pdf":
        try:
            from pypdf import PdfReader

            text = "\n".join((pg.extract_text() or "") for pg in PdfReader(str(p)).pages)
        except Exception as e:  # noqa: BLE001
            return f"PDF faylni o'qib bo'lmadi: {e}"
    else:
        raw = p.read_bytes()
        if b"\x00" in raw[:4096]:
            return f"Bu matnli fayl emas ({_size(len(raw))}). Uni send_file_to_user bilan yuborish mumkin."
        text = raw.decode("utf-8", errors="replace")
    if len(text) > MAX_READ_CHARS:
        text = text[:MAX_READ_CHARS] + f"\n... (fayl uzun, birinchi {MAX_READ_CHARS} belgi ko'rsatildi)"
    return text


def write_file(path: str, content: str, append: bool = False) -> str:
    p = _p(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, "a" if append else "w", encoding="utf-8") as f:
        f.write(content)
    return f"Yozildi: {p}"


def move_path(source: str, destination: str) -> str:
    src, dst = _p(source), _p(destination)
    if not src.exists():
        return f"Topilmadi: {src}"
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(src), str(dst))
    return f"Ko'chirildi: {src} -> {dst}"


def copy_path(source: str, destination: str) -> str:
    src, dst = _p(source), _p(destination)
    if not src.exists():
        return f"Topilmadi: {src}"
    if src.is_dir():
        shutil.copytree(src, dst, dirs_exist_ok=True)
    else:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
    return f"Nusxa olindi: {src} -> {dst}"


def delete_path(path: str) -> str:
    """Faylni butunlay o'chirmaydi — Korzinaga (Recycle Bin) yuboradi."""
    p = _p(path)
    if not p.exists():
        return f"Topilmadi: {p}"
    from send2trash import send2trash

    send2trash(str(p))
    return f"Korzinaga yuborildi: {p}"


def create_folder(path: str) -> str:
    p = _p(path)
    p.mkdir(parents=True, exist_ok=True)
    return f"Papka tayyor: {p}"


def send_file_to_user(path: str) -> str:
    p = _p(path)
    if not p.is_file():
        return f"Fayl topilmadi: {p}"
    if p.stat().st_size > 49 * 1024 * 1024:
        return "Fayl 49 MB dan katta — Telegram bot orqali yuborib bo'lmaydi."
    outbox.append(p)
    return f"Fayl Telegramga yuborish navbatiga qo'yildi: {p.name}"


def open_app(name: str) -> str:
    """Dastur, fayl yoki papkani ochadi (masalan: notepad, calc, chrome, "C:\\...\\fayl.docx")."""
    target = name.strip()
    p = _p(target)
    if IS_WIN:
        if p.exists():
            os.startfile(str(p))  # type: ignore[attr-defined]
        else:
            # "start" Windows'ning ro'yxatdan o'tgan dasturlarini nomi bo'yicha topadi
            subprocess.Popen(["cmd", "/c", "start", "", target], shell=False)
    else:
        subprocess.Popen(["xdg-open", str(p) if p.exists() else target])
    return f"Ochildi: {target}"


def open_url(url: str) -> str:
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    webbrowser.open(url)
    return f"Brauzerda ochildi: {url}"


def list_running_apps() -> str:
    names = {}
    for proc in psutil.process_iter(["name", "memory_info"]):
        try:
            n = proc.info["name"] or "?"
            mem = proc.info["memory_info"].rss if proc.info["memory_info"] else 0
            names[n] = names.get(n, 0) + mem
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue
    top = sorted(names.items(), key=lambda kv: kv[1], reverse=True)[:40]
    return "\n".join(f"{n}  ({_size(m)})" for n, m in top)


def close_app(process_name: str) -> str:
    name = process_name.lower()
    if not name.endswith(".exe") and IS_WIN:
        name += ".exe"
    killed = 0
    for proc in psutil.process_iter(["name"]):
        try:
            if (proc.info["name"] or "").lower() == name:
                proc.terminate()
                killed += 1
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue
    return f"{killed} ta jarayon yopildi ({name})." if killed else f"{name} ishlayotgani topilmadi."


def system_info() -> str:
    lines = [
        f"Kompyuter: {platform.node()} — {platform.system()} {platform.release()}",
        f"Vaqt: {datetime.now():%Y-%m-%d %H:%M}",
        f"Protsessor yuklamasi: {psutil.cpu_percent(interval=0.5)}%",
    ]
    vm = psutil.virtual_memory()
    lines.append(f"Operativ xotira: {_size(vm.used)} / {_size(vm.total)} ({vm.percent}%)")
    bat = psutil.sensors_battery()
    if bat:
        state = "zaryadlanmoqda" if bat.power_plugged else "batareyadan"
        lines.append(f"Batareya: {bat.percent:.0f}% ({state})")
    for part in psutil.disk_partitions(all=False):
        try:
            du = psutil.disk_usage(part.mountpoint)
            lines.append(f"Disk {part.mountpoint}: bo'sh {_size(du.free)} / {_size(du.total)}")
        except (PermissionError, OSError):
            continue
    return "\n".join(lines)


def media_control(action: str, times: int = 1) -> str:
    import pyautogui

    keys = {
        "volume_up": "volumeup", "volume_down": "volumedown", "mute": "volumemute",
        "play_pause": "playpause", "next": "nexttrack", "previous": "prevtrack",
    }
    if action not in keys:
        return f"Noma'lum amal: {action}"
    pyautogui.press(keys[action], presses=max(1, min(int(times), 50)), interval=0.03)
    return f"Bajarildi: {action} x{times}"


def power(action: str, delay_seconds: int = 0) -> str:
    if not IS_WIN:
        return "Bu amal faqat Windows'da ishlaydi."
    d = str(max(0, int(delay_seconds)))
    cmds = {
        "shutdown": ["shutdown", "/s", "/t", d],
        "restart": ["shutdown", "/r", "/t", d],
        "cancel": ["shutdown", "/a"],
        "lock": ["rundll32.exe", "user32.dll,LockWorkStation"],
        "sleep": ["rundll32.exe", "powrprof.dll,SetSuspendState", "0,1,0"],
        "logoff": ["shutdown", "/l"],
    }
    if action not in cmds:
        return f"Noma'lum amal: {action}"
    subprocess.Popen(cmds[action])
    return f"Bajarildi: {action}" + (f" ({d} soniyadan keyin)" if action in ("shutdown", "restart") else "")


def run_powershell(command: str, timeout: int = 60) -> str:
    exe = "powershell" if IS_WIN else "pwsh"
    if not IS_WIN and not shutil.which("pwsh"):
        exe = None
    args = [exe, "-NoProfile", "-NonInteractive", "-Command", command] if exe else ["bash", "-lc", command]
    try:
        res = subprocess.run(
            args, capture_output=True, text=True, timeout=min(int(timeout), 600),
            encoding="utf-8", errors="replace",
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
    except subprocess.TimeoutExpired:
        return f"Buyruq {timeout} soniyada tugamadi va to'xtatildi."
    out = (res.stdout or "") + (("\n[stderr]\n" + res.stderr) if res.stderr.strip() else "")
    out = out.strip() or "(natija bo'sh)"
    if len(out) > 20_000:
        out = out[:20_000] + "\n... (qisqartirildi)"
    return f"[exit code {res.returncode}]\n{out}"


# ------------------------------------------------------------ tavsiflar

_SAFE_PS_PREFIXES = (
    "get-", "test-path", "resolve-path", "select-string", "measure-object",
    "dir ", "ls ", "where.exe", "ipconfig", "systeminfo", "hostname", "whoami",
)


def powershell_is_safe(command: str) -> bool:
    """Faqat o'qiydigan oddiy buyruqlar tasdiqsiz bajariladi."""
    c = command.strip().lower()
    if any(ch in c for ch in (";", "&", "|", ">", "`", "$(", "\n")):
        return False
    return c.startswith(_SAFE_PS_PREFIXES) or c in ("dir", "ls", "ipconfig", "hostname", "whoami", "systeminfo")


def _schema(props: dict, required: list[str]) -> dict:
    return {"type": "object", "properties": props, "required": required, "additionalProperties": False}


S = {"type": "string"}
I = {"type": "integer"}

TOOLS: dict[str, dict] = {
    "list_dir": {
        "fn": list_dir, "risk": "safe",
        "description": "Papka ichidagi fayl va papkalarni ko'rsatadi. 'desktop', 'downloads', 'documents' "
                       "kabi qisqa nomlar yoki to'liq yo'l (C:\\Users\\...) qabul qilinadi.",
        "input_schema": _schema({"path": S}, ["path"]),
    },
    "find_files": {
        "fn": find_files, "risk": "safe",
        "description": "Nomi bo'yicha fayl/papka qidiradi (masalan 'hisobot', '*.pdf'). root — qayerdan "
                       "qidirish (standart: foydalanuvchi papkasi). Butun diskni qidirish uchun root='C:\\\\'.",
        "input_schema": _schema({"pattern": S, "root": S, "limit": I}, ["pattern", "root", "limit"]),
    },
    "read_file": {
        "fn": read_file, "risk": "safe",
        "description": "Matnli fayl, Word (.docx) yoki PDF faylning matnini o'qiydi.",
        "input_schema": _schema({"path": S}, ["path"]),
    },
    "write_file": {
        "fn": write_file, "risk": "confirm",
        "description": "Faylga matn yozadi (yangi fayl yaratadi yoki ustiga yozadi). append=true bo'lsa oxiriga qo'shadi.",
        "input_schema": _schema({"path": S, "content": S, "append": {"type": "boolean"}}, ["path", "content", "append"]),
    },
    "create_folder": {
        "fn": create_folder, "risk": "safe",
        "description": "Yangi papka yaratadi.",
        "input_schema": _schema({"path": S}, ["path"]),
    },
    "move_path": {
        "fn": move_path, "risk": "confirm",
        "description": "Fayl yoki papkani ko'chiradi yoki nomini o'zgartiradi.",
        "input_schema": _schema({"source": S, "destination": S}, ["source", "destination"]),
    },
    "copy_path": {
        "fn": copy_path, "risk": "safe",
        "description": "Fayl yoki papkadan nusxa oladi.",
        "input_schema": _schema({"source": S, "destination": S}, ["source", "destination"]),
    },
    "delete_path": {
        "fn": delete_path, "risk": "confirm",
        "description": "Fayl yoki papkani Korzinaga (Recycle Bin) yuboradi. Butunlay o'chirmaydi.",
        "input_schema": _schema({"path": S}, ["path"]),
    },
    "send_file_to_user": {
        "fn": send_file_to_user, "risk": "safe",
        "description": "Kompyuterdagi faylni foydalanuvchiga Telegram orqali yuboradi (49 MB gacha).",
        "input_schema": _schema({"path": S}, ["path"]),
    },
    "open_app": {
        "fn": open_app, "risk": "safe",
        "description": "Dastur, fayl yoki papkani ochadi. Masalan: 'notepad', 'calc', 'chrome', 'msedge', "
                       "'winword', 'excel', 'explorer', 'ms-settings:', yoki faylning to'liq yo'li.",
        "input_schema": _schema({"name": S}, ["name"]),
    },
    "open_url": {
        "fn": open_url, "risk": "safe",
        "description": "Standart brauzerda sayt ochadi. Saytda ish bajarish kerak bo'lsa, keyin ekran asboblari bilan davom eting.",
        "input_schema": _schema({"url": S}, ["url"]),
    },
    "list_running_apps": {
        "fn": list_running_apps, "risk": "safe",
        "description": "Hozir ishlab turgan dasturlar ro'yxati (xotira bo'yicha saralangan).",
        "input_schema": _schema({}, []),
    },
    "close_app": {
        "fn": close_app, "risk": "confirm",
        "description": "Dasturni jarayon nomi bo'yicha yopadi (masalan 'chrome', 'notepad'). Saqlanmagan ishlar yo'qolishi mumkin.",
        "input_schema": _schema({"process_name": S}, ["process_name"]),
    },
    "system_info": {
        "fn": system_info, "risk": "safe",
        "description": "Batareya, protsessor, xotira, disk joyi va vaqt haqida ma'lumot.",
        "input_schema": _schema({}, []),
    },
    "media_control": {
        "fn": media_control, "risk": "safe",
        "description": "Ovoz balandligi va musiqa: volume_up, volume_down, mute, play_pause, next, previous. "
                       "times — necha marta bosish (har biri ~2%). Aniq darajaga qo'yish uchun: avval volume_down 50 marta "
                       "(0% ga), keyin volume_up kerakli_foiz/2 marta.",
        "input_schema": _schema({"action": {"type": "string", "enum": [
            "volume_up", "volume_down", "mute", "play_pause", "next", "previous"]}, "times": I}, ["action", "times"]),
    },
    "power": {
        "fn": power, "risk": "confirm",
        "description": "Kompyuterni o'chirish (shutdown), qayta yoqish (restart), uxlatish (sleep), qulflash (lock), "
                       "tizimdan chiqish (logoff) yoki rejalashtirilgan o'chirishni bekor qilish (cancel).",
        "input_schema": _schema({"action": {"type": "string", "enum": [
            "shutdown", "restart", "sleep", "lock", "logoff", "cancel"]}, "delay_seconds": I}, ["action", "delay_seconds"]),
    },
    "run_powershell": {
        "fn": run_powershell, "risk": "powershell",
        "description": "Windows PowerShell buyrug'ini bajaradi va natijasini qaytaradi. Boshqa asboblar yetmaganda ishlating. "
                       "Faqat o'qiydigan oddiy buyruqlar (Get-...) tasdiqsiz, qolganlari foydalanuvchi tasdig'i bilan bajariladi.",
        "input_schema": _schema({"command": S, "timeout": I}, ["command", "timeout"]),
    },
}

def api_tool_definitions() -> list[dict]:
    defs = []
    for name, t in TOOLS.items():
        defs.append({
            "name": name,
            "description": t["description"],
            "input_schema": t["input_schema"],
            "strict": True,
        })
    return defs


def needs_confirmation(name: str, args: dict) -> bool:
    risk = TOOLS[name]["risk"]
    if risk == "safe":
        return False
    if risk == "powershell":
        return not powershell_is_safe(args.get("command", ""))
    if name == "power" and args.get("action") in ("lock", "cancel"):
        return False
    return True


def run_tool(name: str, args: dict) -> str:
    if name not in TOOLS:
        raise ValueError(f"Noma'lum asbob: {name}")
    return str(TOOLS[name]["fn"](**args))
