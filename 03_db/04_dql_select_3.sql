# 그룹함수
# - 그룹의 통계를 반환하는 함수
# - sum(), avg(), count(), max(), min()

# sum(컬럼)
# - null(빈칸상태)이 아닌 컬럼의 합
select
    sum(menu_price)
from
    tbl_menu;




# avg(컬럼)
# - null(빈칸상태)이 아닌 컬럼의 합
select
    avg(menu_price)
from
    tbl_menu;




# 카테고리 코드가 10인 메뉴의 평균 가격
select
    avg(menu_price)
from
    tbl_menu
where
    category_code = 10;



# 메뉴 가격 최대값, 최소값
select
    max(menu_price) as 최대값,
    min(menu_price) as 최소값

from
    tbl_menu;



# null과 연산을 수행하면 모든 결과가 null 이므로
select 1 + null; # 제외


# 합계, 평균 -> 숫자 데이터 컬럼에만 적용 가능
# 최대, 최소 -> 숫자, 문자, 날짜 모두 사용 가능

select
    max(menu_name),
    min(menu_name)
from
    tbl_menu;
#   ㄱ 이 최솟값 ㅎ 이 최댓값



# count( * | 컬럼명) : 행의 개수를 조회
# count( *) : 모든 행(null 포함) 개수
# count(컬럼명) : 지정된 컬럼 값 중 null인 컬럼을 제외한 행의 개수

select
    count(*),  # 전체 행 개수 - 12행
    count(ref_category_code) # null 제외한 행 개수 - 12 -3 = 9
from
    tbl_category;



# ==========================================================
# group by 절
# - 지정된 컬럼 값이 일치하는 행을 그룹화 시키는 구문
select
    category_code,
    count(*), # 각 그룹의 모든 행의 개수
    sum(menu_price), # 각 그룹의 가격 합계
    avg(menu_price), # 각 그룹의 가격 평균
    max(menu_price), # 각 그룹의 메뉴 최대값
    min(menu_price)  # 각 그룹의 메뉴 최솟값

from
    tbl_menu
group by
    category_code; # category_code 컬럼 값이 같은 행을 그룹화



# group by 사용 시 주의 사항
# 1. null 도 별도 그룹으로 묶임
# 2. select 절에는 group by 기준이 된 컬럼 + 그룹함수만 작성 가능

select
    ref_category_code
    # category_name    # 그룹화되지 않은 컬럼으로 인해 오류
from
    tbl_category
group by
    ref_category_code;




### 그룹 내 하위 그룹 구성 가능
# category_code로 1차 그룹화 후
# 각 그룹에서 orderable_status가 같은 행끼리 2차 그룹화
select
    category_code,
    orderable_status,
    count(*) # 2차 그룹화된 orderable_status에 대한 카운트 수행

from
    tbl_menu
group by
    category_code,
    orderable_status # 그룹화되지 않은 컬럼(orderable_status)으로 인한 오류가 있을 시  해당 줄 처럼 추가
order by
    category_code asc;



### where + group by : 필터링된 행 중 컬럼값이 같은 행 그룹화
# - where : 지정된 테이블에서 행을 필터링
# - group by : 컬럼 값이 같은 행을 그룹화

# Q . 메뉴 테이블에서 카테고리별 개수, 합계를 구하기
# 단 , 메뉴 가격이 10000원 이상인 메뉴만
select
    category_code,  # 10000원 이상인 메뉴
    count(*),       # 몇 개 있는지
    sum(menu_price) # 합계 가격 표시
from
    tbl_menu
where
    menu_price >= 10000
group by
    category_code;


# Q. 메뉴 테이블에서 주문이 가능한 메뉴 중
# 카테고리 코드가 4, 10인 메뉴의
# 카테고리별 개수 조회

select
    c.category_name,
    count(*)
from tbl_menu m
join
    tbl_category c
on
    m.category_code = c.category_code
where
    m.orderable_status = 'Y'
    and
    m.category_code in (4, 10)
group by
    c.category_name;



# ==============================================
# having 절
# - group by를 통해 만들어진 그룹에 대한 조건을 작성하는 구문
# - having 절 작성 시 항상 그룹함수가 포함된다.

# Q. 메뉴 테이블에서
# 카테고리 별 메뉴 개수가 2개 이상인 카테고리의
# 카테고리 번호, 개수 출력

select
    category_code,
    count(*) # 카테고리별 메뉴 개수
from
    tbl_menu
group by
    category_code
having
    count(*) >= 2; # 카테고리 별 메뉴 개수 2개 이상




# Q. 카테고리 테이블에서
# 부모 카테고리(ref_category_code) 별로 ( => 그룹화) , 개수가 3개 이상인
# 부모 카테고리 번호, 개수 조회
# 부모카테고리 오름차순르로 조회

select
    ref_category_code,
    count(*)
from
    tbl_category
where
    ref_category_code is not null # 쿼리 결괴에서 null 제외, != 사용 불가능
group by
    ref_category_code
having
    count(*) >= 3
order by
    ref_category_code asc;




# select구문에 작성 가능한 모든 절 사용
select
    ref_category_code,
    count(*)
from
    tbl_category
where
    ref_category_code is not null
group by
    ref_category_code # 해당 컬럼으로 그룹화
having
    count(*) >= 3 # 그룹에 대한 조건, 필터링
order by
    count(*) asc
limit 1; # 위 쿼리에서 가장 작은 것 하나 고름

