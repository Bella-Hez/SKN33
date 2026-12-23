# 내장함수
# - MySQL DBMS에 이미 구현된 함수
# - 문자형, 숫자형, 날짜형 별 함수가 따로 제공
# - 반드시 반환 값을 갖는다.

### 문자열 관련 함수
SELECT ASCII('A'), CHAR(65);


# 문자 인코딩: 컴퓨터에서 문자를 표시하는 방법
# UTF-8 : 아스키 코드 문자는 1byte, 나머지는 3byte (MySQL사용)
# UTF-16 : 모든 문자를 2byte(16bit)로 표시

# BIT_LENGTH: 할당된 비트 크기 반환
# CHAR_LENGTH: 문자열 길이 반환,
# LENGTH: 할당된 byte크기 반환


SELECT BIT_LENGTH('pie'),
       CHAR_LENGTH('pie'),
       LENGTH('pie');

SELECT menu_name,
       CHAR_LENGTH(menu_name),
       LENGTH(menu_name),
       BIT_LENGTH(menu_name)
from tbl_menu;


# CONCAT(문자열1, 문자열2, ...), CONCAT_WS(구분자, 문자열1, 문자열2, ...)
# CONCAT: 문자열을 이어붙임
# CONCAT_WS: 구분자와 함께 문자열을 이어붙임 (white space: 공백 문자)
SELECT CONCAT('호랑이', '기린', '토끼');
SELECT CONCAT_WS(',', '호랑이', '기린', '토끼');
SELECT CONCAT_WS('-', '2023', '05', '31');


# ELT(위치, 문자열1, 문자열2, ...), FIELD(찾을 문자열, 문자열1, 문자열2, ...),
# FIND_IN_SET(찾을 문자열, 문자열 리스트), INSTR(기준 문자열, 부분 문자열),
# LOCATE(부분 문자열, 기준 문자열)
# ELT: 해당 위치의 문자열 반환
# FIELD: 찾을 문자열 위치 반환
# FIND_IN_SET: 찾을 문자열의 위치 반환
# INSTR: 기준 문자열에서 부분 문자열의 시작 위치 반환
# LOCATE: INSTR과 동일하고 순서는 반대
SELECT
    ELT(2, '사과', '딸기', '바나나'),
    FIELD('딸기', '사과', '딸기', '바나나'),
    FIND_IN_SET('바나나', '사과,딸기,바나나'),
    INSTR('사과딸기바나나', '딸기'),
    LOCATE('딸기', '사과딸기바나나');

# INSTR(기준문자열, 부분(검색)문자열):
# - 기준 문자열에서 부분 문자열의 시작 위치 반환
select instr('사과딸기바나나', '딸기');  # 딸기가 시작하는 위치 : 3 반환
select instr('사과딸기바나나', '포도');  # 없는 걸 검색했을 때 : 0 반환-> 없음을 의미



# Q. 메뉴테이블에서 메뉴명에 '마늘'이 포함된 메뉴만 조회

# like 이용
select
    *
from
    tbl_menu
where
    menu_name like '%마늘%';

# instr 이용
select
    *
from
    tbl_menu
where
    instr(menu_name, '마늘') > 0;



# LPAD(문자열, 길이, 채울 문자열), RPAD(문자열, 길이, 채울 문자열)
# LPAD: 문자열을 길이만큼 왼쪽으로 늘린 후에 빈 곳을 문자열로 채운다.
# RPAD: 문자열을 길이만큼 오른쪽으로 늘린 후에 빈 곳을 문자열로 채운다.
SELECT LPAD('왼쪽', 6, '@'),
       RPAD('오른쪽', 6 ,'@');



# SUBSTRING(문자열, 시작위치, 길이)
# SUBSTRING: 시작 위치부터 길이만큼의 문자를 반환
# - 길이를 생략하면 시작 위치부터 끝까지 반환
SELECT SUBSTRING('안녕하세요 반갑습니다.', 7, 2),
       SUBSTRING('안녕하세요 반갑습니다.', 7),
       SUBSTRING('안녕하세요 반갑습니다.', INSTR('안녕하세요 반갑습니다.', '반갑'))



# RAND: 0 이상 1 미만의 실수를 구한다.
select rand();
select rand() rand(); # 각각 다른 수가 나옴




# 1~45 사이의 난수 1개 조회
# 0.0 <= x < 1.0
# 0.0 <= x * 45 < 45.0
# 0.0 <= floor(x * 45 + 1) < 46.0

select floor(rand() * 45 + 1); # floor : 내림, 소숫점 버림, 정수부분만 나타남



#=============================================================
# 날짜 관련 함수
# now() : 현재 시간
# adddate( date, 일수 )
# subdate( date, 일수 )
select
    now(),
    adddate(now(), 1),
    subdate(now(), 1),
    adddate(now(), interval 1 month), # day, month, year
    subdate(now(), interval 1 month);

select
    datediff('2026-11-20', now()),
    timediff('17:07:11', '13:06:10');



# extract(단위 from date)
# - date에서 해당하는 단위 추출
# - 단위: year, quarter, month,
#    week, day, hour, minute, second, microsecond


# date_format(datetime, 형식문자열) -> 문자열
select
    date_format(now(), '%y/%m/%d'),
    date_format(now(), '%Y/%m/%d'),
    date_format(now(), '%h:%i');

# str_to_date(문자열, 형식문자열) -> datetime
select
    str_to_date('25/04/21', '%y/%m/%d'),
    str_to_date('2025/04/21', '%Y/%m/%d'),
    cast('2025/04/21' as date); -- 날짜시간형식 유추가 가능한 경우

# 기타함수
# null처리 함수 - ifnull(값, null일때 값)
select
    ifnull(category_code, '미지정') category_code
from
    tbl_menu;

# 삼항연산처리 - if(조건식, 참일때 값, 거짓일때 값)
select
    isnull(category_code),
    if(isnull(category_code), '미지정', category_code) category_code
from
    tbl_menu;

select
    menu_name,
    menu_price,
    if(menu_price < 10000, '싼', '비싼') price_clf
from
    tbl_menu;



