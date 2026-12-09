#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Headroom 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Headroom — will this store hold for five years",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "In five years, will this store hold",
        "og:description": "Five-year need against capacity, 3-2-1 replication, media life, migration, verification and cost on eight signals. The collection that fills first is named. The plan is never sent.",
        "twitter:title": "Headroom — will this store hold for five years",
        "twitter:description": "Capacity, replication, media life, verification and cost on one screen. In the browser only.",
        "description": "Judge a digital preservation capacity plan on five-year headroom, 3-2-1 replication, media life, migration, integrity verification, cost basis, vital-record protection and units, and see which collection fills first. The plan never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Headroom 홈": "Headroom home",
    "디지털 보존 용량 판정": "Digital preservation capacity check",
    "주요 섹션": "Main sections",
    "대장": "Ledger",
    "판정": "Verdict",
    "컬렉션": "Collections",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "대장 넣기로 바로 가기": "Skip to the ledger input",
    # ── 히어로 ───────────────────────────────────────────────────
    "5년 뒤, 이 저장소는": "In five years, will this store",
    "버티는가": "still hold",
    "디지털 보존 용량 계획을 그대로 넣으면 컬렉션마다 여덟 신호 — 5년 뒤 필요량과 할당량의 여유, 사본 3·매체 2종·외부 1의 복제, 매체 수명의 80%, 이전 계획, 무결성 검증 주기, 단가와 예산의 근거, 필수 기록 보호, 식별과 단위 — 를 견주어 어느 컬렉션이 먼저 포화되고 어디서 사본이 모자라는지 가려냅니다. 포화 연도와 5년 누적 비용을 함께 적고, 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the digital preservation capacity plan as it is: for each collection Headroom compares eight signals — the headroom between the five-year need and the capacity, three copies on two media with one off site, media at 80% of life, the migration plan, the integrity verification interval, the basis for unit cost and budget, protection of vital records, and identity and units — and shows which collection fills first and where copies fall short. The saturation year and the five-year cost are written beside it, with an order to fix them. The plan is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Try my own ledger",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "5년": "5 years",
    "전망 기간": "horizon",
    "3-2-1": "3-2-1",
    "복제 원칙": "replication rule",
    "전송": "sent",
    "표본 · 한빛공원관리공단 디지털 아카이브 2026년": "Sample · Hanbit Park Management Corporation digital archive, 2026",
    "8 컬렉션": "8 collections",
    "지적 11건": "11 findings",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "용량 여유": "Capacity",
    "복제": "Replication",
    "매체 수명": "Media life",
    "검증": "Verification",
    "5년 뒤": "In 5 years",
    "전자문서": "Electronic records",
    "용량 부족": "capacity short",
    "조사 연구자료": "Research data",
    "행정 박물": "Administrative objects",
    "사본 부족": "too few copies",
    "현재": "Now",
    "첫 포화": "First saturation",
    "표본 보존 용량 판정 요약": "Sample capacity verdict summary",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Ledger",
    "용량 계획을 그대로 넣으세요": "Paste the capacity plan as it is",
    "머리글 한 줄과 컬렉션마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 용량은 TB로 읽고 GB는 1,000분의 1로 환산합니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per collection is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Volumes are read in TB, and GB is divided by a thousand. The ledger is read in the browser only.",
    "디지털 보존 용량 대장": "Digital preservation capacity ledger",
    "대장 파일 고르기": "Choose a ledger file",
    "표본 — 손볼 곳이 많은 대장": "Sample — a plan with many places to fix",
    "표본 — 5년을 버티는 대장": "Sample — a plan that holds for five years",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 컬렉션, 보존기간, 현재량(TB), 연증가율, 할당량(TB), 사본수, 매체종류, 오프사이트, 매체연식, 매체수명, 최근이전, 검증주기, 단가(원/TB/년), 연예산(원). 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — collection, retention, volume (TB), annual growth, capacity (TB), copies, media types, off site, media age, media life, last migration, verification interval, unit cost (KRW/TB/year), annual budget (KRW). Column names may differ slightly; absent columns are skipped.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 계획으로 5년을 버티나": "Will this plan hold for five years",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(실제 디스크의 건강, 계약의 단가 조항, 재해 복구 훈련, 매체의 실제 오류율)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the page always says what this check cannot know: the health of the disks, the unit-cost clauses of a contract, disaster recovery drills, and the real error rate of media.",
    "보존 용량 정합 점수": "Capacity compliance score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Filter by severity",
    # ── 03 컬렉션 ────────────────────────────────────────────────
    "03 — 컬렉션": "03 — Collections",
    "어느 컬렉션이 먼저 차는가": "Which collection fills first",
    "막대는 해마다 사본까지 포함한 실제 점유량이고, 점선은 지금 할당량의 합입니다. 선을 넘는 해가 포화 연도입니다. 컬렉션 표에서 5년 뒤 필요량과 할당량을 나란히 보세요.": "Each bar is the real occupancy including copies for that year, and the dashed line is the sum of today's capacity. The year the line is crossed is the saturation year. Compare the five-year need and the capacity side by side in the table.",
    "5년 점유량 전망": "Five-year occupancy outlook",
    "할당 안": "Within capacity",
    "할당 초과": "Over capacity",
    "할당량 합계": "Total capacity",
    "현재 점유 (TB)": "Occupancy now (TB)",
    "5년 뒤 필요 (TB)": "Need in 5 years (TB)",
    "컬렉션과 사본": "Collections and copies",
    "문제 유형 필터": "Filter by problem type",
    "용량": "Capacity",
    "비용": "Cost",
    "보존기간": "Retention",
    "현재 TB": "Volume (TB)",
    "사본": "Copies",
    "5년 뒤 필요": "Need in 5 years",
    "할당": "Capacity",
    "여유": "Headroom",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 포화 연도가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. After fixing, put the same plan in again and record how the score and the saturation year move.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(컬렉션 수, 전망 기간, 사본 배수, 적용한 여유율과 근거)을 함께 적습니다. 이 보고서는 예산 편성을 대신하지 않고, 검토 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — collection count, horizon, copy factor, the margin applied and its basis. This report does not replace budgeting; it leaves the evidence to bring to a review meeting.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──────────────────────────────────────────────────
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "용량은 사본까지 센다": "Capacity is counted with copies",
    "5년 뒤 필요량은 현재량 × 사본 수 × (1 + 연증가율)^5로 계산하고, 할당량이 그 115% 이상일 때 여유가 있다고 봅니다. 15%는 이 도구가 정한 최소 여유입니다. 컬렉션마다 증가율이 다르므로 합계가 아니라 컬렉션 단위로 판정하며, 포화 연도는 사본 포함 점유량이 할당량을 넘는 첫 해입니다.": "The five-year need is volume × copies × (1 + annual growth)^5, and capacity counts as sufficient at 115% of that. The 15% is this tool's minimum margin. Growth differs by collection, so each is judged on its own rather than in total, and the saturation year is the first year the occupancy including copies passes the capacity.",
    "사본 셋, 매체 둘, 바깥 하나": "Three copies, two media, one outside",
    "사본 3개 이상, 매체 2종 이상, 기관 밖 사본 1개 이상(3-2-1)을 기본으로 봅니다. 매체는 수명의 80%가 지나면 이전 대상으로, 무결성 검증은 영구·30년 기록이 6개월, 그 밖이 12개월을 넘으면 지적으로 봅니다. 기관의 보존 정책이 다른 값을 정하면 대장의 열에 그 값을 적으세요.": "Three copies, two media types and one copy off site (3-2-1) are the baseline. Media past 80% of their life are due for migration, and verification intervals beyond six months for permanent and 30-year records, or twelve months for the rest, are flagged. If an institution's preservation policy sets other values, put them in the ledger's columns.",
    "대장은 남지 않는다": "The ledger does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 단가는 원/TB/년으로 읽고, 5년 비용은 해마다 늘어난 점유량에 단가를 곱해 더한 추정치입니다. 표본은 모두 가상 기관의 가상 컬렉션입니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Unit cost is read as KRW per TB per year, and the five-year cost multiplies each year's growing occupancy by that unit cost. Every sample is an invented collection from an invented institution.",
    "이 도구는 대장에 적힌 값만 봅니다. 실제 디스크·테이프의 건강 상태, 계약서의 단가 조항과 약정, 재해 복구 훈련 결과, 매체의 실제 오류율은 확인하지 못합니다. 견적·계약이 이 계산과 다르면 계약을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot see the health of disks or tapes, the unit-cost and commitment clauses of a contract, disaster recovery drill results, or the real error rate of media. When a quotation or contract differs from this calculation, follow the contract.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "디지털 보존 용량 계획에서 5년 뒤 필요량과 할당량의 여유·복제 3-2-1·매체 수명·이전 계획·무결성 검증·비용 근거를 여덟 신호로 견주어, 먼저 포화되는 컬렉션과 위험한 사본을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a digital preservation capacity plan on five-year headroom, 3-2-1 replication, media life, migration, integrity verification and cost basis, and points at the collection that fills first and the copies at risk. It neither stores nor sends the ledger.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys written")


if __name__ == "__main__":
    main()
