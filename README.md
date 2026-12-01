# AFTER SIREN — 경보 이후

수도권을 모티브로 한 가상 도시에서 편의점 직원의 첫날을 플레이하는 한국어 픽셀아트 웹게임입니다. 경보가 울리면 손님과 골목을 지나 지하 대피소로 이동합니다. 오전·오후·야간의 선택은 물자와 피로, 이웃과의 관계에 반영됩니다.

[GitHub Pages에서 플레이하기](https://emptypizza.github.io/prj261201/)

## 로컬 실행

Node.js 24와 pnpm 11.25.0을 사용합니다.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

터미널에 표시되는 로컬 주소의 `/prj261201/` 경로를 엽니다. 같은 네트워크의 휴대전화에서 확인하려면 `pnpm dev --host 0.0.0.0`을 실행하고 표시된 네트워크 주소를 엽니다.

## 검증과 배포

```sh
pnpm test
pnpm build
pnpm preview
```

TypeScript 타입 검사와 Vite 빌드를 통과하면 `dist/`에 정적 게임이 생성됩니다. `pnpm deploy:pages`는 테스트와 빌드를 실행하고 결과를 `gh-pages` 브랜치에 올립니다. GitHub Pages는 이 브랜치의 루트에서 게임을 게시합니다.

진행 기록은 플레이한 브라우저의 LocalStorage에 저장됩니다. 로컬 개발 주소와 공개 주소에는 각각의 기록이 생깁니다.
