import type { GameState } from "./game";

interface Conversation {
  speaker: string;
  question: string;
  answer: string;
}

export function getConversation(state: GameState): Conversation[] {
  switch (state.stage) {
    case "shop":
      return [
        {
          speaker: "노란 점퍼 손님",
          question: "오늘도 영수증 챙겨드릴까요?",
          answer:
            "네, 주세요. 저 이사 온 지 얼마 안 됐거든요. 뒷면에 ‘세탁소 옆’, ‘우리 집 오는 길’ 같은 걸 적어 둬요. 여기는 이제 눈 감고도 오는데, 영수증은 아직 받아 가네요.",
        },
      ];
    case "morning":
      return [
        {
          speaker: "김연우",
          question: "아까 골목에서 많이 놀랐죠?",
          answer:
            state.route === "escort"
              ? "편의점에서 산 물을 얼마나 꽉 쥐었는지, 내려오니까 병 옆구리가 쏙 들어가 있더라고요. 같이 걸을 때는 그런 줄도 몰랐어요. 제 걸음이 좀 느렸죠?"
              : "모퉁이를 도는데 저쪽에서 손이 쑥 올라오더라고요. 그제야 ‘아, 저기구나’ 했어요. 여기 앉아서 보니까 제가 들고 온 것도 아까 계산한 생수 딱 한 병이네요.",
        },
        {
          speaker: "박 기사",
          question: "여기서는 다들 기사님이라고 부르세요?",
          answer:
            "집사람 전화에도 내가 ‘지하 박 기사’라고 떠요. 한번은 장갑 사다 달라고 전화했더니 ‘어디가 또 고장 났나요?’ 그러더라고. 평소엔 문 안 열린다, 등 나갔다 할 때나 찾던 얼굴들인데 오늘은 죄다 한자리에서 보네요.",
        },
      ];
    case "afternoon":
      return [
        {
          speaker: "박 기사",
          question: "공구 상자가 어느 쪽에 있어요?",
          answer:
            "이 의자 아래요. 손잡이에 헝겊 감은 거. 오래 들고 있으면 손바닥이 아파서 딸애가 못 입는 체육복으로 감아 줬어요. 어두워도 손에 닿으면 압니다.",
        },
        {
          speaker: "김연우",
          question: "아이 어머니가 어디 계셨는지 봤어요?",
          answer:
            "방금 제 오른편에 계셨어요. 애가 엄마한테 계속 자기가 종이컵 들겠다고 했거든요. 저 소리 들려요? 컵 톡톡 두드리는 소리. 둘이 바로 근처에 있는 것 같아요.",
        },
      ];
    case "night":
      return [
        {
          speaker: "김연우",
          question: "아까 그 아이는 좀 어때요?",
          answer: state.lampLoaned
            ? "통로등 켜졌을 때 자기 그림자부터 밟아 보더라고요. 엄마 그림자도 밟고. 둘이 그렇게 왔다 갔다 하다가 지금은 저 담요 속에 발 두 쌍만 나와 있어요."
            : "아까 이름 물어봐 줬잖아요. 엄마 만나고 나서는 여기 앉은 사람들한테 거꾸로 이름을 물으러 다녔어요. 제 이름도 세 번이나 불러 보더니, 부르다 말고 잠들었어요.",
        },
        {
          speaker: "박 기사",
          question: "라디오 옆에 연필을 왜 두 자루 두셨어요?",
          answer:
            "아까 하나 깎다 심을 뚝 부러뜨렸거든. 방송은 내가 연필 깎는다고 기다려 주진 않을 테니까. 하나는 거기 둬요. 나도 남이 받아 적을 때는 귀만 기울이고 좀 쉬게.",
        },
      ];
    default:
      return [];
  }
}
