# 커리어핏 · CareerFit

[홈페이지 열기](https://zandhiforce.github.io/career-fit/) · [서비스 체험](https://zandhiforce.github.io/career-fit/demo/)

직접 맡은 업무와 사용 기술로 채용 공고의 필수조건을 확인하는 과정을 보여주는 정적 웹사이트입니다.

## 살펴보기

- [요구사항](https://zandhiforce.github.io/career-fit/requirements/)과 [기능명세서](https://zandhiforce.github.io/career-fit/functions/)에서 제품 정책, 처리 기준과 관련 도면을 검색하고 선택한 범위를 인쇄할 수 있습니다.
- [API 개요](https://zandhiforce.github.io/career-fit/api/)에서 사용자 동작 45개를 검색하고 연결된 기능을 확인할 수 있습니다.
- 사용자 동선에서 5가지 과정을 49단계로 따라가거나 모바일 화면 10개를 선택할 수 있습니다. 화면 지도는 16개 화면과 99개 상태를 연결합니다.
- 프로젝트 정보에서 설계와 구현 단계를 구별하고, 기능 41개와 인수 조건 68건을 검색할 수 있습니다. 예를 들어 REC-02를 열면 필수조건 누락을 확인할 T25와 관련 테이블이 표시됩니다.
- 홈페이지의 추천 근거 보기에서 필수조건 판정 화면으로 이동합니다.
- 체험판에서는 ‘어떤 기술인가요?’를 누르고 예시 답변을 넣은 뒤 전송하고 대화를 마칩니다. 추천 전후 비교에서 달라진 조건을 확인할 수 있습니다.
- [화면설계서 v4.1](https://zandhiforce.github.io/career-fit/screens/)에서 78쪽을 검색하고 349개 핀의 설명을 확인할 수 있습니다. [전체 PDF](https://zandhiforce.github.io/career-fit/screens/screens.pdf)도 제공합니다.
- [데이터베이스 설계](https://zandhiforce.github.io/career-fit/database/)에서 전체 관계도, 핵심 관계도, 목차와 9개 영역별 ERD를 한글·영문·물리 모델로 볼 수 있습니다. 테이블과 컬럼을 검색하고 외래키를 따라가 보세요.
- [기술 설계](https://zandhiforce.github.io/career-fit/engineering/)에서 도면 19장과 설계 결정 8개, 추천 처리 사례와 인수 조건을 확인할 수 있습니다. [아키텍처 9장 PDF](https://zandhiforce.github.io/career-fit/figures/architecture.pdf)와 [동선과 처리 10장 PDF](https://zandhiforce.github.io/career-fit/figures/flows.pdf)도 제공합니다.

## 로컬 실행

Node.js 26, npm 12, Chrome에서 확인했습니다. 설치와 빌드 후 미리 보기 서버를 엽니다.

```sh
npm ci
npm run build
npm run preview
```

[로컬 홈페이지](http://127.0.0.1:4338/career-fit/)를 브라우저에서 엽니다. 이 주소가 사용 중이라면 이전 미리 보기 프로세스를 확인하세요. 별도 터미널에서 `npm run check:site`를 실행합니다. PowerShell에서 접근성 검사도 실행하려면 먼저 `$env:AXE='1'`을 설정합니다.

빌드 후 `npm run check:direct`는 실제 Chrome의 새 탭에서 API 개요를 포함한 직접 링크 25건을 확인합니다. 파일 이름과 대소문자가 정확히 일치하는 로컬 산출물만 사용합니다. 외부 저장소 링크는 주소만 검증합니다.

배포 후에는 PowerShell에서 아래 명령으로 실제 Pages 주소를 검사합니다. 배포한 커밋과 같은 버전에서 실행하고, 검사 후에는 로컬 주소로 돌아갑니다.

```powershell
$env:CHECK_PAGES='1'
$env:AXE='1'
try { npm run check:site } finally { Remove-Item Env:CHECK_PAGES, Env:AXE -ErrorAction SilentlyContinue }
```

## 변경분 확인

- 화면 목차에서 기능 ID, 상태, 핀 본문, 테이블명, 설계도와 인수 조건 번호를 검색할 수 있습니다. 예를 들어 `P28.2`를 검색해 열면 필수조건 판정 설명이 선택됩니다. 기존 `proof/#pin-2` 링크도 유지합니다.
- `npm run check:local`은 공개 파일 목록과 고정 자료의 SHA-256, 화면 연결, SVG, 빌드 결과와 링크를 확인합니다. 목록과 고정 자료는 `tests/publication.json`에서 변경분을 검토한 뒤 갱신합니다. 자동 생성된 번들 이름은 고정하지 않습니다.
- `npm run check:index`는 작업 폴더, 스테이징 영역과 기준 브랜치 이후 커밋을 점검합니다. 기본값은 `origin/master`이며 검토한 기준 커밋을 `PUBLIC_BASE`로 지정할 수 있습니다.
- 게시 승인 후 푸시 전에 깨끗한 작업 폴더에서 `npm run check:push`를 실행합니다. 이 명령은 푸시하지 않습니다. GitHub Actions에서는 빌드 검사를 통과한 결과만 Pages에 전달합니다. 공개 저장소에 보내기 전 원문과 이용 권한은 별도로 확인해야 합니다.

## 체험 범위

가상 자료, 브라우저의 규칙 기반 질문과 예시 비교를 사용합니다. 개인정보를 입력하지 마세요. 체험 상태는 해당 탭에 보관되며 초기화할 수 있습니다. 실제 서버와 AI를 사용하지 않습니다. 설계 문서에 소개한 인수 조건은 향후 서비스 구현 후 실행할 예정입니다.

GitHub Pages에 게시한 검토본입니다. 호스팅 과정에서 GitHub가 보안 목적으로 접속 IP를 기록합니다. [GitHub Pages 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
