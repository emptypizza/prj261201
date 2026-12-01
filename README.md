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

## 조작과 플레이 범위

방향키나 WASD로 이동하고 E로 표식과 상호작용합니다. 터치 화면에서는 목적지를 누르거나 방향 패드를 사용할 수 있습니다. 대피소의 ‘주변 사람과 대화’는 턴을 소비하지 않습니다. 이번 데모는 야간 행동 후 첫날 생존 기록에서 끝납니다.

## 아트

[편의점 프롤로그 일러스트](public/art/saebom-store.webp)는 내장 ImageGen으로 생성했습니다. 플레이 지도와 캐릭터는 게임의 픽셀 렌더러가 그립니다. Barlow Condensed의 [글꼴 라이선스](public/fonts/OFL.txt)를 함께 배포합니다.

<details>
<summary>프롤로그 일러스트 생성 프롬프트</summary>

Use case: stylized-concept. Asset type: landscape pixel-art key frame for a serious Korean indie narrative survival video game. A lovely, meticulously hand-placed pixel artwork of a small independent Korean corner convenience store and its neighborhood at sunset, a warm mundane moment immediately before an emergency. Wide cinematic 16:9 establishing shot seen from pavement height at a gentle slightly high three-quarter angle, storefront occupies center and left midway from about 20% to 70% of composition. An off-white long backlit Korean shop sign with simple dark green and orange striping and the SMALL legible wording '새봄 편의점', warm amber light through large shop windows reveals shelves of drinks, tiny employee behind counter, awning, crates and a vending machine on sidewalk. On the right a small parked dark teal scooter by potted foliage and narrow wet alley leading to cool dark taller apartment blocks, utility poles, overhead wires. Sparse warm apricot sunset sky in upper left, slate blue shadows, jade, desaturated teal, sparse russet warmth, reflective pavement. Authentic detailed 1990s 16-bit adventure game background, aggressively crisp chunky square pixels, dithered shading, no vector lines, no soft smooth gradients. Painterly density with deliberate readable composition, calm and quietly absorbing. A few small people for scale. Edge-to-edge illustration, no typography besides tiny in-world signs, no logos, no text overlay, no title, no badges, no HUD, no border. Nice midtone brightness, not postapocalyptic ruins. This is game artwork, not a website mockup.

</details>
