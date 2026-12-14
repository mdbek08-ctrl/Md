"""Claude'ning "computer use" asboblarini Windows'da bajaruvchi qism.

Claude ekran rasmini ko'radi va sichqoncha/klaviatura amallarini so'raydi.
Bu yerda ular pyautogui orqali haqiqiy ekranda bajariladi.
"""
from __future__ import annotations

import base64
import ctypes
import io
import math
import sys
import time

import pyautogui
import pyperclip
from PIL import Image, ImageGrab

from . import config

# Windows'da ekran masshtabi (125%, 150%) bo'lsa ham koordinatalar to'g'ri bo'lishi uchun.
if sys.platform == "win32":
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(2)
    except Exception:
        try:
            ctypes.windll.user32.SetProcessDPIAware()
        except Exception:
            pass

# Sichqonchani ekranning chap yuqori burchagiga olib borsangiz — agent darhol to'xtaydi.
pyautogui.FAILSAFE = True
pyautogui.PAUSE = 0.05

# Claude ko'radigan rasm o'lchami bilan haqiqiy ekran o'lchami orasidagi nisbat.
_scale = 1.0
_shot_size = (0, 0)

# xdotool uslubidagi tugma nomlari -> pyautogui nomlari
_KEY_MAP = {
    "return": "enter", "enter": "enter", "kp_enter": "enter",
    "escape": "esc", "esc": "esc",
    "backspace": "backspace", "delete": "delete", "del": "delete",
    "tab": "tab", "space": "space",
    "page_up": "pageup", "prior": "pageup", "page_down": "pagedown", "next": "pagedown",
    "home": "home", "end": "end", "insert": "insert",
    "up": "up", "down": "down", "left": "left", "right": "right",
    "super": "win", "super_l": "win", "win": "win", "windows": "win", "cmd": "win", "meta": "win",
    "ctrl": "ctrl", "control": "ctrl", "control_l": "ctrl", "control_r": "ctrl",
    "alt": "alt", "alt_l": "alt", "alt_r": "alt",
    "shift": "shift", "shift_l": "shift", "shift_r": "shift",
    "caps_lock": "capslock", "print": "printscreen",
    "audiovolumeup": "volumeup", "xf86audioraisevolume": "volumeup",
    "audiovolumedown": "volumedown", "xf86audiolowervolume": "volumedown",
    "audiomute": "volumemute", "xf86audiomute": "volumemute",
    "minus": "-", "plus": "+", "equal": "=", "comma": ",", "period": ".", "slash": "/",
}


def _key(name: str) -> str:
    k = name.strip()
    low = k.lower()
    if low in _KEY_MAP:
        return _KEY_MAP[low]
    if len(low) >= 2 and low[0] == "f" and low[1:].isdigit():
        return low  # f1..f24
    return low if len(k) > 1 else k


def _combo(text: str) -> list[str]:
    return [_key(p) for p in text.split("+") if p.strip()]


def _modifiers(text: str | None) -> list[str]:
    return _combo(text) if text else []


def _to_real(coord) -> tuple[int, int]:
    x, y = coord
    return int(round(x / _scale)), int(round(y / _scale))


def _encode(img: Image.Image) -> dict:
    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return {
        "type": "image",
        "source": {
            "type": "base64",
            "media_type": "image/png",
            "data": base64.b64encode(buf.getvalue()).decode(),
        },
    }


def _fit(img: Image.Image) -> Image.Image:
    """Rasmni API cheklovlariga (uzun tomon 2576px, ~4784 vizual token) va sozlamaga moslash."""
    w, h = img.size
    long_edge = min(config.SCREENSHOT_LONG_EDGE, 2576)
    s = min(1.0, long_edge / max(w, h))
    # vizual token cheklovi: ceil(w/28)*ceil(h/28) <= 4784
    while math.ceil(w * s / 28) * math.ceil(h * s / 28) > 4784:
        s *= 0.95
    if s < 1.0:
        img = img.resize((max(1, int(w * s)), max(1, int(h * s))), Image.LANCZOS)
    return img


def grab_screen() -> Image.Image:
    """Butun asosiy ekranni rasmga oladi (Claude ko'radigan o'lchamda)."""
    global _scale, _shot_size
    img = ImageGrab.grab(all_screens=False).convert("RGB")
    real_w, _ = img.size
    img = _fit(img)
    _scale = img.size[0] / real_w
    _shot_size = img.size
    return img


def screenshot_block() -> dict:
    return _encode(grab_screen())


def screenshot_png_bytes() -> bytes:
    img = ImageGrab.grab(all_screens=False).convert("RGB")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def _paste_text(text: str) -> None:
    """Unicode (kirill, o'zbekcha belgilar) matnni bufer orqali yozish."""
    try:
        old = pyperclip.paste()
    except Exception:
        old = None
    pyperclip.copy(text)
    time.sleep(0.05)
    pyautogui.hotkey("ctrl", "v")
    time.sleep(0.15)
    if old is not None:
        try:
            pyperclip.copy(old)
        except Exception:
            pass


def _click(button: str, clicks: int, inp: dict) -> None:
    mods = _modifiers(inp.get("text"))
    for m in mods:
        pyautogui.keyDown(m)
    try:
        if inp.get("coordinate"):
            x, y = _to_real(inp["coordinate"])
            pyautogui.click(x=x, y=y, button=button, clicks=clicks, interval=0.08)
        else:
            pyautogui.click(button=button, clicks=clicks, interval=0.08)
    finally:
        for m in reversed(mods):
            pyautogui.keyUp(m)


def run_member(name: str, inp: dict) -> list[dict] | str:
    """Bitta computer-toolset amalini bajaradi. Natija: matn yoki rasm bloklari."""
    if _scale == 1.0 and _shot_size == (0, 0):
        grab_screen()  # masshtabni aniqlab olish uchun

    if name == "screenshot":
        time.sleep(0.3)
        return [screenshot_block()]

    if name == "zoom":
        x0, y0, x1, y1 = inp["region"]
        rx0, ry0 = _to_real((x0, y0))
        rx1, ry1 = _to_real((x1, y1))
        full = ImageGrab.grab(all_screens=False).convert("RGB")
        crop = full.crop((min(rx0, rx1), min(ry0, ry1), max(rx0, rx1), max(ry0, ry1)))
        tw, th = _shot_size
        cw, ch = crop.size
        s = min(tw / max(cw, 1), th / max(ch, 1))
        crop = crop.resize((max(1, int(cw * s)), max(1, int(ch * s))), Image.LANCZOS)
        return [_encode(_fit(crop))]

    if name == "left_click":
        _click("left", 1, inp)
    elif name == "right_click":
        _click("right", 1, inp)
    elif name == "middle_click":
        _click("middle", 1, inp)
    elif name == "double_click":
        _click("left", 2, inp)
    elif name == "triple_click":
        _click("left", 3, inp)
    elif name == "left_click_drag":
        sx, sy = _to_real(inp["start_coordinate"])
        ex, ey = _to_real(inp["coordinate"])
        mods = _modifiers(inp.get("text"))
        for m in mods:
            pyautogui.keyDown(m)
        try:
            pyautogui.moveTo(sx, sy)
            pyautogui.mouseDown()
            pyautogui.moveTo(ex, ey, duration=0.4)
            pyautogui.mouseUp()
        finally:
            for m in reversed(mods):
                pyautogui.keyUp(m)
    elif name == "mouse_move":
        x, y = _to_real(inp["coordinate"])
        pyautogui.moveTo(x, y, duration=0.15)
    elif name == "left_mouse_down":
        pyautogui.mouseDown()
    elif name == "left_mouse_up":
        pyautogui.mouseUp()
    elif name == "cursor_position":
        x, y = pyautogui.position()
        return f"[{int(x * _scale)}, {int(y * _scale)}]"
    elif name == "scroll":
        amount = int(inp.get("scroll_amount", 3))
        direction = inp.get("scroll_direction", "down")
        mods = _modifiers(inp.get("text"))
        if inp.get("coordinate"):
            x, y = _to_real(inp["coordinate"])
            pyautogui.moveTo(x, y)
        for m in mods:
            pyautogui.keyDown(m)
        try:
            step = 120 * amount  # bitta g'ildirak "qadami" Windows'da 120
            if direction == "up":
                pyautogui.scroll(step)
            elif direction == "down":
                pyautogui.scroll(-step)
            elif direction == "left":
                pyautogui.hscroll(-step)
            elif direction == "right":
                pyautogui.hscroll(step)
        finally:
            for m in reversed(mods):
                pyautogui.keyUp(m)
    elif name == "type":
        text = inp.get("text", "")
        if text.isascii() and "\n" not in text:
            pyautogui.write(text, interval=0.01)
        else:
            _paste_text(text)
    elif name == "key":
        keys = _combo(inp["text"])
        for _ in range(int(inp.get("repeat", 1))):
            pyautogui.hotkey(*keys) if len(keys) > 1 else pyautogui.press(keys[0])
    elif name == "hold_key":
        keys = _combo(inp["text"])
        for k in keys:
            pyautogui.keyDown(k)
        time.sleep(min(float(inp.get("duration", 1)), 300))
        for k in reversed(keys):
            pyautogui.keyUp(k)
    elif name == "wait":
        time.sleep(min(float(inp.get("duration", 1)), 300))
    else:
        raise ValueError(f"Noma'lum amal: {name}")

    time.sleep(0.15)
    return "OK"
