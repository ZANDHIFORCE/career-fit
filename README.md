# 커리어핏 · CareerFit

[홈페이지 열기](https://zandhiforce.github.io/career-fit/) · [서비스 체험](https://zandhiforce.github.io/career-fit/demo/)

직접 맡은 업무와 사용 기술로 채용 공고의 필수조건을 확인하는 과정을 보여주는 정적 웹사이트입니다.

## 살펴보기

- 홈페이지의 추천 근거 보기에서 필수조건 판정 화면으로 이동합니다.
- 체험판에서는 ‘어떤 기술인가요?’를 누르고 예시 답변을 넣은 뒤 전송하고 대화를 마칩니다. 추천 전후 비교에서 달라진 조건을 확인할 수 있습니다.
- [요구사항 명세서](https://zandhiforce.github.io/career-fit/requirements/)에서 v4.1 기능별 요구사항 41개와 제품 정책 4개, 설계 결정 8개, 인수 조건 68건을 검색할 수 있습니다. 인수 조건은 구현 후 확인할 예상 결과입니다.
- [기능명세서](https://zandhiforce.github.io/career-fit/functions/)에서 각 기능의 입력과 처리, 예외와 복귀, 화면과 기술 설계 연결을 확인할 수 있습니다. [개인 업무](https://zandhiforce.github.io/career-fit/functions/#PRO-02)처럼 항목별로 연결할 수 있으며, 인쇄 시 현재 검색 결과의 본문을 모두 펼칩니다.
- [API 개요](https://zandhiforce.github.io/career-fit/api/)에서 사용자 동작 45개를 검색하고 연결된 기능을 확인할 수 있습니다.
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

[로컬 홈페이지](http://127.0.0.1:4326/career-fit/)를 브라우저에서 엽니다. 이 주소가 사용 중이라면 이전 미리 보기 프로세스를 확인하세요. 별도 터미널에서 `npm run check:site`를 실행합니다. PowerShell에서 접근성 검사도 실행하려면 먼저 `$env:AXE='1'`을 설정합니다.

## 체험 범위

가상 자료, 브라우저의 규칙 기반 질문과 예시 비교를 사용합니다. 개인정보를 입력하지 마세요. 체험 상태는 해당 탭에 보관되며 초기화할 수 있습니다. 실제 서버와 AI를 사용하지 않습니다. 설계 문서에 소개한 인수 조건은 향후 서비스 구현 후 실행할 예정입니다.

GitHub Pages에 게시한 검토본입니다. 호스팅 과정에서 GitHub가 보안 목적으로 접속 IP를 기록합니다. [GitHub Pages 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
