import streamlit as st
# 실행 명령어
# streamlit run [파일명].py

# 페이지 제목
st.title("☺️Hello, Streamlit!☺️")

st.header("header", divider="rainbow")
st.subheader(":green[sub]header", divider="red")

# text: 단순글자
st.text("text test")

# write
# - 단순 글자 뿐만 아니라 마크다운, 표, 리스트, 차트, 입력타입 등에 따라 출력 방식이 정해짐
st.write("write test")
st.write("write **markdown**지원")
st.write("`write`")

st.markdown("### markdown")
st.html("<h3><mark>html</mark>도 지원</h3>")




st.subheader(":red[magic]", divider="yellow")

"streamlit magic"
"변수나 리터럴 값이 출력 구문 내에 없어도 화면에 값을 기록하는 기능"

100

lst = [10, 20, 30]
lst

dct = {"a":10, "b":20, "c":30}
dct



code = '''def hello():
    print("Hello, Streamlit!")'''
st.code(code, language="python")



st.latex(r'''
    a + ar + a r^2 + a r^3 + \cdots + a r^{n-1} =
    \sum_{k=0}^{n-1} ar^k =
    a \left(\frac{1-r^{n}}{1-r}\right)
    ''')


st.badge("New")
st.badge("Success", icon=":material/check:", color="green")

st.markdown(
    ":violet-badge[:material/star: Favorite] :orange-badge[⚠️ Needs review] :gray-badge[Deprecated]"
)

# metric: 측량, 측정
st.subheader(":blue[metric", divider="blue")
st.metric(label="Temperature", value="70 °F", delta="1.2 °F")


col1, col2, col3 = st.columns(3)
col1.metric("Temperature", "70 °F", "1.2 °F")
col2.metric("Wind", "9 mph", "-8%")
col3.metric("Humidity", "86%", "4%")

