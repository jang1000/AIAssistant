# 나만의 AI 비서 시스템

구성: **GitHub**(코드) → **Netlify**(배포 + AI 서버 함수) + **Supabase**(로그인 + 데이터 저장)

## 1. Supabase
1. supabase.com에서 새 프로젝트를 만들어요.
2. SQL Editor에 `supabase/schema.sql`을 붙여 넣고 실행해요.
3. Project Settings → API에서 **Project URL**과 **anon public key**를 복사해 둬요.
4. (처음 한 번) Authentication → Sign In / Providers → Email에서, 개인용이면 가입 후 `Confirm email`을 끄면 편해요.

## 2. GitHub
```
git init && git add . && git commit -m "ai secretary"
git branch -M main
git remote add origin https://github.com/내아이디/ai-secretary.git
git push -u origin main
```

## 3. Netlify
1. Add new site → Import from Git → 위 저장소 선택. (빌드 설정은 netlify.toml이 자동 적용)
2. Site configuration → Environment variables에 입력:
   - `SUPABASE_URL` : Supabase Project URL
   - `SUPABASE_ANON_KEY` : anon public key
   - `ANTHROPIC_API_KEY` : Anthropic API 키 (서버 함수에서만 사용, 화면에 노출되지 않아요)
   - `ALLOWED_EMAILS` : 내 이메일 (여러 명이면 쉼표로 구분) — **꼭 넣으세요**. 없으면 가입한 누구나 내 API 비용을 쓸 수 있어요.
   - `CLAUDE_MODEL` : (선택) 기본값 claude-sonnet-5-5
3. Deploy. 이후 GitHub에 push하면 자동 배포돼요.

## 4. 마무리
- 사이트에서 회원가입 → 로그인.
- 내 계정을 만든 뒤 Supabase의 Authentication → Sign In / Providers에서 **Allow new users to sign up**을 끄면 다른 사람이 가입할 수 없어요.

## 동작 방식
- 데이터: 로그인한 사용자별로 `app_state` 한 줄에 저장(행 단위 보안 RLS로 본인만 접근).
- AI: 화면 → `/.netlify/functions/ai`(로그인 세션 확인 후) → Claude.
