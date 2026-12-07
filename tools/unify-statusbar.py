# 앱 화면 원본의 상단바(시각·섬·신호·배터리)를 한 가지 모양으로 통일한다.
#   python3 tools/unify-statusbar.py            ← 아래 목록 전부
#   python3 tools/unify-statusbar.py "01_책상"   ← 그 원본만
# 그다음 그림을 다시 만든다:  swift tools/build-images.swift <웹 이름…>
#
# 기준 상단바 = BAR_SOURCE(일기 쓰기 화면)의 것: 7:00 · 검은 섬 · 신호 4칸 · 5G · 검은 배터리 100.
# 방식: ① 화면 위쪽 띠(STRIP줄)를 그 화면 자신의 바탕으로 덮어 원래 상단바를 지우고
#       ② 기준 화면에서 뽑아 둔 '상단바 글자만'(바탕 대비 어두운 정도)을 그 위에 곱해 얹는다.
#       화면 캡처에 검은 둥근 모서리가 찍혀 있으면(시뮬레이터 캡처) 그것도 바탕으로 메운다 — 테두리는 웹에서 입힌다(.phone .bezel).
# 원본 폴더의 파일을 그 자리에서 바꾸고, 바꾸기 전 것은 '<이름> (상단바 통일 전).png'로 남긴다(이미 있으면 그것을 원본으로 다시 만든다).
# ★ 새 앱 화면을 더하면 TARGETS에 넣고 한 번 돌릴 것. 기준 상단바를 바꾸려면 statusbar-7-00.png를 새로 뽑을 것(--extract).
import os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import median_filter, gaussian_filter

SRC = os.path.expanduser("~/Downloads/개발./인드웰 웹사이트 그림 재료/실제 앱 화면")
BAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "statusbar-7-00.png")   # 기준 상단바(글자만, 흰 바탕 대비 비율)
BAR_SOURCE = "06b_일기 쓰기"
W, H = 1206, 2622          # 원본 크기(아이폰 17 Pro 화면)
STRIP = 164                # 상단바가 들어 있는 띠의 높이(섬 아래 끝 152 + 여유)
BAND = 14                  # 띠 바로 아래, 바탕을 재는 줄 수(이 줄들에는 아무 글자도 없어야 한다)
TARGETS = [
    "01_책상", "02_작성창", "03_서재", "04a_독후감 목록", "04b_독후감 데미안 1·2차", "05b_돌아온 글 (팝업)", "06b_일기 쓰기",
    "07a_과거의 오늘 (맨 위 2025)", "07b_과거의 오늘 (2024·2023)", "07c_과거의 오늘 (맨 아래 2022)", "07d_쌓여간 날들 (24일 칸 흐림)",
    "08a_독후감 목록 (표지)", "08b_독후감 데미안 2·3차",
]


def load(name):
    before = os.path.join(SRC, name + " (상단바 통일 전).png")      # 이미 통일한 적이 있으면 그 전 것이 진짜 원본
    im = Image.open(before if os.path.exists(before) else os.path.join(SRC, name + ".png")).convert("RGBA")
    assert im.size == (W, H), f"{name}: 크기가 {im.size} — {W}×{H}이어야 한다"
    rgba = np.asarray(im).astype(np.float32)
    return rgba[:, :, :3] * (rgba[:, :, 3:] / 255)                  # 투명한 모서리는 검게(아래 fill_corners가 메운다)


def fill_corners(a):
    """시뮬레이터 캡처의 검은 둥근 모서리(검은 틀 + 회색 테두리 줄)를 바탕으로 메운다. 없으면 그대로."""
    if a[6, 6].max() > 30 or a[6, W - 7].max() > 30:               # 모서리 안쪽 몇 칸이 새까맣지 않으면 모서리 없는 캡처
        return a, False
    a = a.copy()
    black = a.max(axis=2) < 25                                      # 본문 글자(짙은 갈색)는 여기에 안 걸린다
    R = 300                                                         # 모서리가 미치는 범위
    calm = np.median(a[H - R - 60:H - R], axis=0)                   # 아래 모서리 바로 위 60줄의 칸별 바탕(글자는 중앙값에서 빠진다)
    # 위쪽은 띠(STRIP) 아래만 손본다 — 띠 안은 strip_background가 통째로 덮는다. 띠 아래에서는 모서리가 가장자리 몇 칸뿐이다.
    for y in list(range(STRIP, R)) + list(range(H - R, H)):
        for xs in (np.arange(0, R), np.arange(W - 1, W - 1 - R, -1)):
            reach = xs[:60] if y < R else xs                        # 아래쪽 맨 끝 줄은 모서리가 옆으로 길게 눕는다
            hit = np.nonzero(black[y, reach])[0]
            if hit.size == 0:
                continue
            run = int(hit[-1]) + 1 + 8                              # 검은 틀(사이에 회색 테두리 줄이 끼어 있다)의 끝 + 흐린 경계
            cols = xs[:run]
            if y < R:                                               # 위쪽: 같은 줄의 바로 안쪽 바탕으로
                a[y, cols] = a[y, xs[run + 3]]
            else:                                                   # 아래쪽: 그 칸의 바탕을 내려 긋는다(카드 가장자리 같은 세로 줄이 이어지게)
                a[y, cols] = calm[cols]
    return a, True


def strip_background(a):
    """띠 바로 아래 줄들의 바탕을 위로 이어 붙인 '상단바 없는 띠'를 만든다."""
    band = a[STRIP:STRIP + BAND]
    col = np.median(band, axis=0)                                   # 칸마다의 바탕색 (W, 3)
    low = median_filter(col, size=(41, 1), mode="nearest")          # 종이결(잔 무늬)을 뺀 큰 흐름
    detail = col - low
    keep = np.abs(detail).max(axis=1, keepdims=True) > 8            # 책상의 세로 줄처럼 뚜렷한 것만 남긴다
    base = low + detail * keep
    rng = np.random.default_rng(7)
    grain = gaussian_filter(rng.normal(0, 1, (STRIP, W)), 0.8)
    mid = band[:, 120:W - 120]                                      # 종이결의 세기는 가운데에서만 잰다(가장자리 흠 제외)
    grain *= float((mid - gaussian_filter(mid, (2, 2, 0))).std()) / max(grain.std(), 1e-6)
    return np.clip(base[None, :, :] + grain[:, :, None], 0, 255)


def extract():
    """기준 화면에서 상단바 글자만 뽑아 BAR에 저장한다(바탕=흰색, 글자=어두운 정도)."""
    a = load(BAR_SOURCE)
    ratio = np.clip(a[:STRIP] / np.maximum(strip_background(a), 1), 0, 1)
    ratio[ratio.min(axis=2) > 0.95] = 1.0                           # 글자가 없는 곳의 잔 무늬는 버린다
    Image.fromarray((ratio * 255).round().astype(np.uint8)).save(BAR)
    print("기준 상단바 저장:", BAR)


def unify(name):
    before = os.path.join(SRC, name + " (상단바 통일 전).png")
    cur = os.path.join(SRC, name + ".png")
    if not os.path.exists(before):
        os.rename(cur, before)
    a, had_corners = fill_corners(load(name))
    bar = np.asarray(Image.open(BAR).convert("RGB")).astype(np.float32) / 255
    a[:STRIP] = strip_background(a) * bar
    Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)).save(cur)
    print("통일:", name, "(검은 모서리도 메움)" if had_corners else "")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args == ["--extract"]:
        extract()
    else:
        assert os.path.exists(BAR), "기준 상단바가 없다 — 먼저 --extract"
        for n in (args or TARGETS):
            assert n in TARGETS, f"목록에 없는 원본: {n}"
            unify(n)
