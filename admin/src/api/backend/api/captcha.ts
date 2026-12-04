// @ts-ignore
/* eslint-disable */

import { request, type RequestOptions } from '@/utils/request';

/** 获取登录图片验证码 GET /api/auth/captcha/img */
export async function captchaCaptchaByImg(
  params: API.CaptchaCaptchaByImgParams,
  options?: RequestOptions,
) {
  return request<API.ImageCaptcha>('/captcha/img', {
    method: 'GET',
    params: { ...params },
    ...(options || {}),
  });
}
