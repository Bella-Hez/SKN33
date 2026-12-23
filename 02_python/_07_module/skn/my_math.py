# 사용자 모듈

pi: float = 3.14

x:int = 20

def get_circle_area(r: float) -> float:
    return pi * r * r


# private 변수 설정
# - private 설정이 강제되진 않는다.
# - 대신 외부에서 직접 사용하는 것을 권장하지 않음
# - import * 에서는 자동 제외가 된다
__z: str = "hello"


# __name__: 현재 모듈의 이름 반환
print("__name__:", __name__)

# 현재 모듈을 import해서 사용하는 경우 하위 코드를 실행하지 마세요 라는 의미

if __name__ == "__main__":
    print("my_math.py를 직접 실행하셨군요")
    pass # 아무것도 하지 말고 넘겨라
else:
    print("*" * 100)
    print("__name__:", __name__)
    print("다른 py 파일에 my_math.py 가 import 되었습니다.")
    print("*" * 100)
