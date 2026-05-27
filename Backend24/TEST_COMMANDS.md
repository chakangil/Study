# AI Study Indexer Backend TEST COMMANDS

## 프로젝트 실행 전 준비

### 1. 패키지 설치

```bash
npm install
```

### 2. .env 생성

Windows:

```bash
copy .env.example .env
```

Mac/Linux:

```bash
cp .env.example .env
```

### 3. .env 설정

```env
PGHOST=
PGPORT=
PGUSER=
PGPASSWORD=
PGDATABASE=

PORT=4000
JWT_SECRET=
```

Supabase DB 기준으로 설정

### 4. uploads 폴더 생성

```bash
mkdir uploads
mkdir uploads/files
mkdir uploads/thumbs
```

### 5. 서버 실행

```bash
npm run dev
```

정상 실행 시:

```bash
PostgreSQL connected
Server running on http://localhost:4000
```

---

# Git 관련 주의사항

* node_modules 업로드 금지
* .env 업로드 금지
* uploads 업로드 금지
* .gitignore 유지 필수
* main 직접 push 금지
* 개인 브랜치 → PR 방식 권장

---

# 현재 완료 도메인

## 01

* auth
* users
* subjects

## 02

* documents
* document_chunks

## 03

* summaries

## 04

* quizzes

## 05

* quiz_sessions
* quiz_results

## 06

* flashcards
* study_logs

## 07

* tutor_reports
* quiz_result_details

---

# 공통 규칙

* JWT 인증 필수
* Authorization: Bearer TOKEN
* ownership 검증 적용
* snake_case request 사용
* camelCase response 사용
* AppError 기반 status/code 반환

---

# 전체 테스트 흐름

회원가입
→ 로그인
→ 과목 생성
→ 문서 업로드
→ chunk 생성
→ summary 생성
→ quiz 생성
→ session 생성
→ result 저장
→ tutor report 생성
→ flashcard 생성
→ study log 생성

---

# 현재 MVP 상태

## 완료

* CRUD MVP
* JWT 인증
* ownership 검증
* validation
* AppError 구조
* Supabase 검증

## 미완료

* AI 자동 생성
* embedding/vector search
* weak concept analysis
* recommendation system
* AI tutor 자동 응답
