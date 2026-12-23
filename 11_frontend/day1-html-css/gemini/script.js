document.addEventListener('DOMContentLoaded', () => {
const form = document.getElementById('search-form');
const input = document.getElementById('question-input');
const searchResultText = document.querySelector('#search-result .status-text');
const answerResultText = document.querySelector('#answer-result .status-text');

const VALID_QUESTION = '휴가 신청 방법은?';
const MATCHED_DOC = '휴가 안내';
const MATCHED_ANSWER = '인사 포털에서 신청합니다.';

// 검색 처리 로직
function handleSearch() {
const query = input.value.trim();

if (query === '') {
    searchResultText.textContent = '';
    answerResultText.textContent = '질문을 입력해 주세요.';
} else if (query === VALID_QUESTION) {
    searchResultText.textContent = MATCHED_DOC;
    answerResultText.textContent = MATCHED_ANSWER;
} else {
    searchResultText.textContent = '';
    answerResultText.textContent = `'${VALID_QUESTION}' 질문만 지원합니다.`;
}
}

// 폼 제출(버튼 클릭 및 Enter 키 입력) 이벤트 처리
form.addEventListener('submit', (e) => {
e.preventDefault();
handleSearch();
});
}); 