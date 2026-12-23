import streamlit as st

st.title("Session State")

# Session : 서버에 접속한 사용자(클라이언트)객체
# Streamlit run -> 내 컴퓨터가 서버 컴퓨터가 됨

description = """
- Streamlit은 버튼 클릭 등 사용자 상호 작용이 발생하면 스크립트(코드)를 위에서 아래로 다시 시작한다.
- 그래서 일반 변수에 저장된 값들이 매번 초기화된다.
- session_state 를 이용하면 같은 사용자 안에서 값을 유지한다. (사용자 기준 == 브라우저)
"""

st.markdown(description)





# # 버튼 클릭 횟수 카운트
# count: int = 0 # 초기값 0
#
# # clicked = st.button("클릭 시 count 1 증가")
# # clicked #Streamlit Magic -> 화면 출력
#
# if st.button("클릭 시 count 1 증가"): # 클릭 시 True 가 됨
#     count += 1  # 카운트 1 증가
#
# st.write("클릭한 횟수:", count)
# # 클릭 후 처음부터 다시 코드를 읽기 때문에(갱신) 1 초과하지 않음.




st.subheader("session_state를 이용한 count", divider="rainbow")

# session_state
# - 서버 컴퓨터 메모리 영역에 접속한 사용자 별 객체

# st.session_state에 count가 없으면 수행
# -> 최초 1회 접속 시에만 실행
if "count" not in st.session_state: #딕셔너리
    st.session_state["count"] = 0 #초기화

if st.button("클릭 시 session_state[count] 1 증가"): # 클릭 시 True 가 됨
    st.session_state["count"] += 1  # 카운트 1 증가

st.write("클릭한 횟수:", st.session_state["count"])


if "count" not in st.session_state: #딕셔너리
    st.session_state["count"] = 0 #초기화

if st.button("클릭 시 session_state[count] 1 감소"): # 클릭 시 True 가 됨
    st.session_state["count"] -= 1  # 카운트 1 증가

st.write("클릭한 횟수:", st.session_state["count"])




