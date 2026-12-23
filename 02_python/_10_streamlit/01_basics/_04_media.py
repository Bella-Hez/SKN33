import streamlit as st
st.title("Media - image")

# 서버 이미지
st.image("../data/sample.png", caption="Mudo")

# 웹 이미지
img_url = "https://i.namu.wiki/i/Y5zESw8CueUZJSMm5ZGFdxlbd7XAziqCAmk83HdGbZlPkwEy0YlLf8Ptq567H5BNJVL0WvxNS6zH7yTBwg3Ub5f2O54xzt_aivBYOHibHj8dIaY0zQFWhSY_OQ-V7-zNO56Ap-CXZjl-GLana73t_g.webp"
st.image(img_url, caption="Mudo")