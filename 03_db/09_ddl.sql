# DDL (Data Definition Language)
# - 데이터베이스 스키마(객체)를
#   만들고(CREATE), 수정하고(ALTER), 삭제하는(DROP) 구문
# - DDL 구문은 실행 시 바로 DB에 반영됨 (DML과 달리)

# [주의사항]
# *** 절대 DML 과 DDL을 혼용해서 작성하지 말자 ***
# 1. DML 구문 수행 -> 트랜잭션에 담긴다
# 2. 중간에 DDL구문 수행
# 3. 트랜잭션 내용이 자동 COMMIT

# ================================================
### create table
/* [작성법]
   create table [if not exists] 테이블명(
   컬럼 1 자료형 [ 제약조건 | auto increment] [default] [comment],
   컬럼 2 자료형 [ 제약조건 ] [default] [comment],
   컬럼 3 자료형 [ 제약조건 ] [default] [comment],
   ...
   );

 */



# auto_increment: 숫자 자동 증가 옵션
# 기본적으로 PK(primary key)컬럼에만 사용 가능

create table product(
    id int primary key auto_increment comment '상품식별코드',
    name varchar(100) not null comment '상품명', # 빈칸이 되면 안됨, 값이 필수로 들어가야한다는 옵션
    price int not null default  0 comment ' 상품가격', # default : 기본값이 들어감
    created_at datetime default current_timestamp comment '상품등록일시' # date : 연월일 / time: 시분초 / datetime: 연월일시분초
)




# 생성한 테이블 조회
select * from product;

# 생성한 테이블 DDL 구문 확인
show create table product;

# 생성한 테이블 설명 조회
desc product;

# 테이블의 메타정보를 조회하는 구문
select
    *
from
    information_schema.TABLES
where
    TABLE_SCHEMA = 'menudb'
    and
    TABLE_NAME = 'product';

# product 테이블에 데이터 추가(INSERT)
insert into product( name) values( '텀블러');  # 기본값 설정 돼있기 때문에 이름만 넣어줘도 됨
insert into product( name, price) values( '머그컵', 5000);

select * from product;

commit;



# id 수정함
update menudb.product
set
    id = '2'
where
    name='머그컵';


# =========================================================
### 제약조건(constraint)
# - 테이블 컬럼에 붙어
#   INSERT, UPDATE 시 각 컬럼에 기록되는 값에 대한 조건을 설정하는 방법
# - 데이터 무결성 보장하는 목적으로 사용
# - 종류: NOT NULL, UNIQUE, PRIMARY KEY, FOREIGN KEY, CHECK

# 제약조건 확인 방법
desc product;

select
    *
from
    information_schema.table_constraints
where
    constraint_schema = 'menudb'
    and
    TABLE_NAME = 'tbl_menu';



# NOT NULL : 지정된 컬럼은 null일 수 없다 == 값 필수
# UNIQUE : 지정된 털럼에는 중복되는 값을 저장ㅎㄹ 수 없다.


DROP TABLE IF EXISTS user_unique;
CREATE TABLE IF NOT EXISTS user_unique (
    user_no INT NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    user_pwd VARCHAR(255) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    gender VARCHAR(3),
    phone VARCHAR(255) NOT NULL UNIQUE, # 컬럼레벨 제약조건
    email VARCHAR(255)
    #, UNIQUE (phone) # 테이블 레벨 제약 조건 설정
) ENGINE=INNODB;

INSERT INTO user_unique
(user_no, user_id, user_pwd, user_name, gender, phone, email)
VALUES
(1, 'user01', 'pass01', '홍길동', '남', '010-1234-5678', 'hong123@gmail.com'),
(2, 'user02', 'pass02', '유관순', '여', '010-777-7777', 'yu77@gmail.com');

SELECT * FROM user_unique;

# UNIQUE 제약조건 위배 # duplicate (중복)
INSERT INTO
    user_unique (user_no, user_id, user_pwd, user_name, gender, phone, email)
VALUES
    (3, 'user03', 'pass03', '이순신', '남',
 '010-888-8888', 'lee222@gmail.com');
# Duplicate entry '010-777-7777' for key 'user_unique.phone'


# 해결방법: phone값을 변경 -> UNIQUE 제약조건 위배 해결
# + NOT NULL 제약조건 위배
INSERT INTO
    user_unique (user_no, user_id, user_pwd, user_name, gender, phone, email)
VALUES
    (3, null, 'pass03', '이순신', '남',
 '010-888-8888', 'lee222@gmail.com');
# Column 'user_id' cannot be null


#  NOT NULL 제약조건 해결 : id 값 변경
INSERT INTO
    user_unique (user_no, user_id, user_pwd, user_name, gender, phone, email)
VALUES
    (3, 'user01', 'pass03', '이순신', '남',
 '010-888-8888', 'lee222@gmail.com');
select * from user_unique;


# PRIMARY KEY (중요)
# - 테이블 내 행을 구별하기 위한 식별자 역할의 컬럼에 추가하는 제약 조건
# - NOT NULL + UNIQUE 특징을 가짐 -> 중복되지 않는 값 필수
# - PRIMARY KEY는 테이블 내에 1개만 설정 가능
# 단, PK 설정이 적용되는 컬럼은 1개 또는 여러 개 묶음(복합키) 가능
# ex ) a, b 컬럼이 있을 때 (a)1-(b)가, (a)2-(b)가는 가능.
DROP TABLE IF EXISTS user_primarykey;

CREATE TABLE IF NOT EXISTS user_primarykey (
--     user_no INT PRIMARY KEY,
    user_no INT,
    user_id VARCHAR(255) NOT NULL,
    user_pwd VARCHAR(255) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    gender VARCHAR(3),
    phone VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    PRIMARY KEY (user_no)
) ENGINE=INNODB;

INSERT INTO user_primarykey
    (user_no, user_id, user_pwd, user_name, gender, phone, email)
VALUES
    (1, 'user01', 'pass01', '홍길동', '남',
     '010-1234-5678', 'hong123@gmail.com'),
    (2, 'user02', 'pass02', '유관순', '여',
     '010-777-7777', 'yu77@gmail.com');

SELECT * FROM user_primarykey;


desc user_primarykey;



# PK 컬럼에 NULL 작성
INSERT INTO user_primarykey
    (user_no, user_id, user_pwd, user_name, gender, phone, email)
VALUES
    (null, 'user03', 'pass03', '이순신', '남',
     '010-777-7777', 'lee222@gmail.com');
# Column 'user_no' cannot be null


# PK 컬럼에 중복값 작성
INSERT INTO user_primarykey
    (user_no, user_id, user_pwd, user_name, gender, phone, email)
VALUES
    (2, 'user03', 'pass03', '이순신', '남',
     '010-777-7777', 'lee222@gmail.com');
# Duplicate entry '2' for key 'user_primarykey.PRIMARY'

### PK 복합키 확인
create table order_composite_pk (
    user_id int,
    prod_id int,
    count int default 1,
    ordered_at datetime default (current_timestamp),
    primary key(user_id, prod_id, ordered_at) # PK 로 user_id, prod_id, ordered_at
);

insert into order_composite_pk
values (1, 1, 10, now());

insert into order_composite_pk
values (2, 1, 5, now());

insert into order_composite_pk
values (3, 100, default, now());

# + pk 컬럼 3개 값이 모두 일치하는 중복 데이터 삽입
insert into order_composite_pk
(select *
 from order_composite_pk
 where user_id = 3);
# Duplicate entry '3-100-2026-06-12 11:31:54' for key 'order_composite_pk.PRIMARY'
#PK 값이 모두 중복되어야 중복으로 인정



# 참조 무결성 : 데이터의 결점을 제거해서 신뢰도를 높임 -> 중복제거 , 중복값 필요시 참조



### FOREIGN KEY(외래키)
# - 참조(reference)된 다른 테이블에서 제공하는 값만 사용가능
# - 참조 무결성을 위배하지 않기 위해 사용
# - 다른 테이블의 PK 또는 UNIQUE가 설정된 컬럼만 참조 가능하다
# - FK 제약조건 설정 시 두 테이블 간의 관계 (RELATIOMSHIP)이 형성된다
#   - 부모테이블 : 참조를 당해서 컬럼 값을 제공하는 테이블
#   - 자식테이블 : 제공되는 참조를 이용해서 다른 테이블의 컬럼값을 사용하는 테이블

DROP TABLE IF EXISTS user_grade;
CREATE TABLE IF NOT EXISTS user_grade (
    grade_code INT NOT NULL UNIQUE,
    grade_name VARCHAR(255) NOT NULL
) ENGINE=INNODB;

INSERT INTO user_grade
VALUES
(10, '일반회원'),
(20, '우수회원'),
(30, '특별회원');

SELECT * FROM user_grade;


# user_foreignkey 생성
DROP TABLE IF EXISTS user_foreignkey1;
CREATE TABLE IF NOT EXISTS user_foreignkey1 (
    user_no INT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    user_pwd VARCHAR(255) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    gender VARCHAR(3),
    phone VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    grade_code INT , # 10, 20, 30만 넣을 수 있고, 필요하면 null도 삽입 가능
    FOREIGN KEY (grade_code)
		REFERENCES user_grade (grade_code) # 어디서 참조했는지 참조 명시
) ENGINE=INNODB;

INSERT INTO user_foreignkey1
    (user_no, user_id, user_pwd, user_name, gender, phone, email, grade_code)
VALUES
    (1, 'user01', 'pass01', '홍길동', '남',
     '010-1234-5678', 'hong123@gmail.com', 10),
    (2, 'user02', 'pass02', '유관순', '여',
     '010-777-7777', 'yu77@gmail.com', 20);

SELECT * FROM user_foreignkey1;


# 부모테이블에서 제공하지 않는 값 삽입: 50
INSERT INTO user_foreignkey1
    (user_no, user_id, user_pwd, user_name, gender, phone, email, grade_code)
VALUES
    (3, 'user03', 'pass03', '이순신', '남',
     '010-777-7777', 'lee222@gmail.com', 50);
# Cannot add or update a child row:
# a foreign key constraint fails
# (`menudb`.`user_foreignkey1`, CONSTRAINT `user_foreignkey1_ibfk_1` FOREIGN KEY (`grade_code`)
# REFERENCES `user_grade` (`grade_code`))


### FK 삭제 옵션 설정
# - 기본값 : 부모 컬럼 값을 자식이 참조 중이면 변경, 삭제 불가능

# - UPDATE/ DELETE SET NULL:
# 부모 컬럼 값을 자식이 참조 중이면 변경, 삭제 시 자식컬럼 값을 NULL로 변경

# - UPDATE/ DELETE CASCADE:
# 부모 컬럼 값을 자식이 참조 중이면 변경, 삭제 시 자식 테이블에서 참조값이 포함된 모든 행을 삭제

DROP TABLE IF EXISTS user_foreignkey2;
CREATE TABLE IF NOT EXISTS user_foreignkey2 (
    user_no INT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    user_pwd VARCHAR(255) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    gender VARCHAR(3),
    phone VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    grade_code INT ,
    FOREIGN KEY (grade_code)
		REFERENCES user_grade (grade_code)
        ON UPDATE SET NULL
        ON DELETE SET NULL
) ENGINE=INNODB;

INSERT INTO user_foreignkey2
(user_no, user_id, user_pwd, user_name, gender, phone, email, grade_code)
VALUES
(1, 'user01', 'pass01', '홍길동', '남', '010-1234-5678', 'hong123@gmail.com', 10),
(2, 'user02', 'pass02', '유관순', '여', '010-777-7777', 'yu77@gmail.com', 20);

SELECT * FROM user_foreignkey2;

DROP TABLE IF EXISTS user_foreignkey1;
# 부모 컬럼값 수정
UPDATE user_grade
SET grade_code = 50
WHERE grade_code = 20;

-- 자식 테이블의 grade_code가 10이 었던 회원의 grade_code값이 NULL이 된 것을 확인
SELECT * FROM user_foreignkey2;



# 부모행 상제
DELETE FROM user_grade
WHERE grade_code = 20;

-- 자식 테이블의 grade_code가 20이 었던 회원의 grade_code값이 NULL이 된 것을 확인
SELECT * FROM user_foreignkey2;

###CHECK 제약조건
# 컬럼에 삽입될 수 있는 값에 대한 조건을 설정
DROP TABLE IF EXISTS user_check;
CREATE TABLE IF NOT EXISTS user_check (
    user_no INT AUTO_INCREMENT PRIMARY KEY,
    user_name VARCHAR(255) NOT NULL,
    gender VARCHAR(3) CHECK (gender IN ('남','여')),
    age INT CHECK (age >= 19)
) ENGINE=INNODB;

INSERT INTO user_check
VALUES
    (null, '홍길동', '남', 25),
    (null, '이순신', '남', 33);

SELECT * FROM user_check;


# gender 컬럼 값 check 위배
INSERT INTO user_check
VALUES (null, '안중근', '남성', 27);

# age 컬럼값 check 위배
INSERT INTO user_check
VALUES (null, '유관순', '여', 17);


#==========================
# alter 테이블 수정
-- alter table 테이블명 [서브명령어] ....
-- - add 컬럼/제약조건 추가
-- - drop 컬럼/제약조건 삭제
-- - modify 컬럼 자료형/not null/기본값 변경
-- - change 컬럼명 변경
-- - rename 테이블명 변경

select * from product;

# 컬럼추가
alter table product
add description varchar(255)
not null
default '설명없음'
after price;

select * from product;

#컬럼 삭제

alter table product
drop description;

select * from product;


# 제약조건 추가
alter table product
add unique (name);

desc product;

# 제약조건 삭제 (name unique 삭제)
alter table product
drop constraint name;

desc product;



# not null 은 modify만 가능
desc product;
alter table product
modify name varchar(100) not null;
desc product;

# 컬럼명 변경
alter table product
change name product_name varchar (100) not null;

desc product;

#================================================
### DROP : 버림
DROP TABLE IF EXISTS product;
desc product;
# Table 'menudb.product' doesn't exist

