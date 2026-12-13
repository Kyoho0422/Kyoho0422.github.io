# Kyoho의 보안 기록

Jekyll과 GitHub Pages로 운영하는 Kyoho의 보안 공부 블로그입니다.

- 블로그: https://kyoho0422.github.io
- 저장소: https://github.com/Kyoho0422/Kyoho0422.github.io

## 새 글 쓰기

`_posts/` 폴더에 `YYYY-MM-DD-영문제목.md` 파일을 만들고 아래처럼 작성합니다.
날짜와 제목, 본문은 실제 작성 내용으로 바꿉니다.

```markdown
---
title: "글 제목"
date: YYYY-MM-DD
categories: []
tags: []
---

여기에 글 내용을 작성합니다.
```

`main` 브랜치에 커밋하고 push하면 GitHub Pages가 배포합니다.
저장소의 Actions 탭에서 배포 결과를 확인할 수 있습니다.

## MD Push로 보안 뉴스 올리기

MD Push에서 블로그 저장소를 선택하고 **HTB 블로그 게시**를 끈 뒤, **저장소 안의 폴더**에 `_posts/security-news`를 입력합니다.

`YYYY-MM-DD-이슈이름.md` 형식으로 파일을 저장해 앱에 놓습니다. 같은 날 여러 건을 올릴 때는 이슈 이름을 다르게 지정합니다. 파일은 아래 형식으로 작성합니다.

```yaml
---
title: "이슈를 한 문장으로 요약"
source_url: "https://x.com/계정/status/게시물번호"
---
```

GitHub Pages가 배포하면 **보안 뉴스** 탭에 날짜, 한 줄 요약, X 원문 링크가 최신순으로 표시됩니다. 달력에 게시 날짜가 자동으로 표시되며, 날짜를 누르면 그날의 뉴스만 볼 수 있습니다. 같은 파일명으로 다시 올리면 기존 항목이 갱신됩니다.

## 카테고리 관리

`_config.yml`의 `category_list`에 적힌 카테고리는 글이 없어도 표시됩니다.
기본 6개 분야와 글에서 사용하는 카테고리가 함께 표시됩니다. 분야별 설명은 `_data/category_details.yml`에서 수정합니다.

## 주요 파일

- `_config.yml`: 블로그 제목, 작성자, GitHub 계정 ID, 주소, 고정 카테고리
- `_posts/`: 게시글
- `_layouts/`: 공통 화면과 게시글 레이아웃
- `assets/css/style.css`: 스타일
- `index.html`: 메인 화면
- `categories.html`: 카테고리별 글 목록
- `about.html`: 소개
- `news.html`: 보안 뉴스 목록


## Kyoho 테마

- `_config.yml`의 `title`과 `author`는 화면에 표시되는 이름입니다. GitHub 링크에는 `github_username`을 사용합니다.
- 홈에서 카테고리를 선택하거나 `/` 키로 검색창에 이동해 제목, 카테고리, 태그를 검색할 수 있습니다. 글은 10개씩 표시합니다. 목록의 링크 버튼으로 현재 카테고리, 검색어, 페이지가 포함된 주소를 복사합니다.
- 오른쪽 위 터미널에서 `help`로 사용법을 확인하고 `ls`와 `cat 글 제목`으로 글을 찾아 열 수 있습니다. `clear`는 기록을 지웁니다.
- 공통 스타일은 `assets/css/style.css`, 본문과 뉴스 달력은 각각 `reading.css`, `news.css`에 있습니다. 목록과 터미널 코드는 `assets/js/archive.js`, `assets/js/terminal.js`에 있습니다.
- 포도 로고와 배너는 `assets/images/kyoho.svg`와 `assets/images/kyoho-night.webp`입니다. 글 옆 아이콘은 `_includes/post-art.html`에서 글의 슬러그에 따라 선택하고 새 글에는 기본 아이콘을 사용합니다.
