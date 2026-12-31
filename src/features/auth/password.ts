/** 가입·비밀번호 변경에 쓰는 비밀번호 규칙 */
export const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,64}$/;
export const PASSWORD_HINT = "8~64자, 영문·숫자·특수문자 포함";
export const PASSWORD_ERROR = "8~64자로 영문·숫자·특수문자를 모두 넣어 주세요";
