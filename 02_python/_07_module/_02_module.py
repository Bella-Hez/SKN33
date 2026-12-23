"""
# 모듈이란?
- .py 파일을 의미
- 프로그램 내 코드 재사용성을 높이기 위해 모듈 단위로 코드를 관리
- 모듈에 작성된 변수, 함수, 클래스 등은 외부에서 import해 사용 가능
- 단, _, __로 시작하는 이름은 "내부용(private)" 이라는 관례가 있음
  -> 외부에서 import 해서 사용하는 것은 지양.

- import * -> 모듈 내 모든 변수, 함수, 클래스 가져오기
           -> 단, _, __ 로 시작하는 변수, 함수, 클래스는 자동제외됨

"""



# 파이썬 내장 모듈 math 가져오기
import math
print("math.pi:", math.pi)

# dir(모듈명) 내장함수 : 해당 모듈의 사용 가능한 속성/함수 등을 나열
print("dir(math):", dir(math))

# dir()내장함수: 현재 모듈(_02_module.py)의 사용 가능한 속성/함수 등을 나열
print("dir():", dir())

# 모듈명 확인(__main__)
# - import 시에는 모듈명.py -> 모듈명 반환
# - 현재 모듈 실행 시에는 "__main__"  반환.
print("__name__:", __name__)
print("math.__name__:", math.__name__)


print("-" * 50)



"""사용자 정의 모듈 가져오기"""
# import skn.my_math (정석)
# print("skn.my_math.pi:", skn.my_math.pi)

"""파이썬 패키지로 모듈 가져오기"""
# sknvhfej == 패키지
# from skn import my_math # skn 패키지 내에서 my_math모듈 가져오기
# print("my_math.pi:", my_math.pi)
# print("my_math.x:", my_math.x)
# print("my_math.get_circlr_area)10", my_math.get_circle_area(10))
# print("my_math.__z:", my_math.__z) # private 변수 가져오기 할순 있지만 권장하지 않음.

"""import * 이용해서 모두 가져오기"""
# from skn.my_math import *         # my math 내 모든걸 가져옴
# print("pi:", pi)
# print("x:", x)
# print("get_circle_area(10):", get_circle_area(10))

# # import * 로 가져올 시 private 변수(__)는 가져오지 않는다.
# print("__z:", __z) # Name Error: name '__z' is not defined

"""import 모듈 별칭 처리"""
# import 모듈명 / import 패키지명.모듈명: 지정된 모듈 가져오기
# -> 사용법 : 모듈명.변수명 / 패키지명.모듈명.변수명

# from 패키지명 import 모듈명 : 지정된 패키지에서 모듈 가져오기
# -> 사용법: 모듈명.변수명

# import 모듈명  as  별칭
# from 패키지명 import  모듈명 as 별칭
# -> 사용법: 별칭.변수명

# from skn import my_math
# my_math.pi

from skn import my_math as mm
print("pi:", mm.pi)
print("x:", mm.x)
print("get_circle_area(10):", mm.get_circle_area(10))

"""
import * 을 이용해서 가져오는 것 보다
import 모듈명, import 모듈명 as 별칭이 더 권장된다

변수명, 함수명 충돌 방지 + 가동성 증가를 위해서 (어떤 모듈의 변수/ 함수인지 구분)
"""

