/*! 표본 — 모두 가상 기관(한빛공원관리공단 디지털 아카이브)의 가상 컬렉션이다. 실제 기관·시스템·계약이 아니다. */

export const SAMPLE_BAD_KO = `컬렉션,보존기간,현재량(TB),연증가율,할당량(TB),사본수,매체종류,오프사이트,매체연식,매체수명,최근이전,검증주기,단가(원/TB/년),연예산(원)
전자문서,영구,42.5,18%,200,3,2,예,3,5,2024,6,180000,60000000
사진·영상,영구,128,22%,700,2,2,예,4,5,2023,12,150000,80000000
웹 아카이브,영구,6.2,35%,120,3,2,예,2,4,2025,24,90000,40000000
구술 기록,영구,3.4,8%,18,4,3,예,5,5,2021,6,250000,30000000
행정 박물,30년,1.8,4%,3,2,1,아니오,3,5,2024,12,200000,20000000
조사 연구자료,10년,12.5,30%,60,3,2,아니오,2,5,2024,12,120000,15000000
마이그레이션 백업,영구,28,20%,100,2,1,아니오,1,3,2025,3,,50000000
시청각 테이프 디지털화,영구,9.6,6%,20,2,2,예,6,6,2019,6,300000,40000000
`;

export const SAMPLE_CLEAN_KO = `컬렉션,보존기간,현재량(TB),연증가율,할당량(TB),사본수,매체종류,오프사이트,매체연식,매체수명,최근이전,검증주기,단가(원/TB/년),연예산(원)
전자문서,영구,42.5,12%,400,3,2,예,2,5,2025,6,180000,80000000
사진·영상,영구,128,10%,900,3,2,예,2,5,2025,6,150000,120000000
웹 아카이브,영구,6.2,25%,75,3,2,예,1,4,2025,6,90000,30000000
구술 기록,영구,3.4,6%,25,4,3,예,2,5,2024,6,250000,20000000
행정 박물,30년,1.8,4%,10,3,2,예,2,5,2024,6,200000,15000000
조사 연구자료,10년,12.5,20%,120,3,2,예,2,5,2025,12,120000,25000000
마이그레이션 백업,영구,28,15%,400,3,2,예,1,3,2025,3,100000,40000000
시청각 테이프 디지털화,영구,9.6,5%,80,3,2,예,2,6,2025,6,300000,30000000
`;

export const SAMPLE_BAD_EN = `collection,retention,volume,growth,capacity,copies,media_types,offsite,media_age,media_life,last_migration,verify,unit_cost,annual_budget
Electronic records,Permanent,42.5,18%,200,3,2,Yes,3,5,2024,6,180000,60000000
Photographs and video,Permanent,128,22%,700,2,2,Yes,4,5,2023,12,150000,80000000
Web archive,Permanent,6.2,35%,120,3,2,Yes,2,4,2025,24,90000,40000000
Oral history,Permanent,3.4,8%,18,4,3,Yes,5,5,2021,6,250000,30000000
Administrative objects,30 years,1.8,4%,3,2,1,No,3,5,2024,12,200000,20000000
Research data,10 years,12.5,30%,60,3,2,No,2,5,2024,12,120000,15000000
Migration backup,Permanent,28,20%,100,2,1,No,1,3,2025,3,,50000000
Audiovisual tape digitisation,Permanent,9.6,6%,20,2,2,Yes,6,6,2019,6,300000,40000000
`;

export const SAMPLE_CLEAN_EN = `collection,retention,volume,growth,capacity,copies,media_types,offsite,media_age,media_life,last_migration,verify,unit_cost,annual_budget
Electronic records,Permanent,42.5,12%,400,3,2,Yes,2,5,2025,6,180000,80000000
Photographs and video,Permanent,128,10%,900,3,2,Yes,2,5,2025,6,150000,120000000
Web archive,Permanent,6.2,25%,75,3,2,Yes,1,4,2025,6,90000,30000000
Oral history,Permanent,3.4,6%,25,4,3,Yes,2,5,2024,6,250000,20000000
Administrative objects,30 years,1.8,4%,10,3,2,Yes,2,5,2024,6,200000,15000000
Research data,10 years,12.5,20%,120,3,2,Yes,2,5,2025,12,120000,25000000
Migration backup,Permanent,28,15%,400,3,2,Yes,1,3,2025,3,100000,40000000
Audiovisual tape digitisation,Permanent,9.6,5%,80,3,2,Yes,2,6,2025,6,300000,30000000
`;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}
