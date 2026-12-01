/*
 * Copyright 1999-2018 Alibaba Group Holding Ltd.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/* eslint-disable import/prefer-default-export */
export const throttle = (fn, delay) => {
  let timer = null;
  return function(...args) {
    const context = this;
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(context, args);
    }, delay);
  };
};

export const getScrollTop = () => {
  let scrollTop = 0;
  if (document.documentElement && document.documentElement.scrollTop) {
    ({ scrollTop } = document.documentElement);
  } else if (document.body) {
    ({ scrollTop } = document.body);
  }
  return scrollTop;
};

export const getLink = link => {
  if (`${link}`.length > 1 && /^\/[^/]/.test(`${link}`)) {
    return `${window.rootPath}${link}`;
  }
  return link;
};

export const getParameter = (search, name) => {
  const [, query = ''] = search.split('?');
  const [hit = ''] = query.split('&').filter(item => name === item.split('=')[0]);
  const [, value = ''] = hit.split('=');
  return value;
};

export const isJsonString = str => {
  try {
    if (typeof JSON.parse(str) === 'object') {
      return true;
    }
  } catch (e) {}
  return false;
};

export const generateUrl = (url, params) => {
  return [
    url,
    '?',
    Object.keys(params)
      .map(key => [key, params[key]].join('='))
      .join('&'),
  ].join('');
};

export const isPlainObject = obj => {
  return Object.prototype.toString.call(obj) === '[object Object]';
};

const AUTH_EXPIRED_MESSAGES = [
  'unknown user!',
  'token invalid!',
  'token expired!',
  'session expired!',
];

/**
 * 判断 HTTP 响应是否表示登录态已失效（如 token 过期或无效）
 * @param {number} status HTTP 状态码
 * @param {string} message 服务端返回的错误信息
 * @returns {boolean} 是否为登录态失效
 */
export const isAuthExpiredResponse = (status, message) => {
  return [401, 403].includes(status) && AUTH_EXPIRED_MESSAGES.includes(message);
};

/**
 * 检查本地缓存的 JWT accessToken 是否已过期；非标准 JWT 或解析失败时返回 false，交由后端校验
 * @param {string} rawToken localStorage 中存储的 token JSON 字符串
 * @returns {boolean} 是否已明确过期
 */
export const isStoredTokenExpired = rawToken => {
  if (!rawToken) {
    return true;
  }
  try {
    const { accessToken = '' } = JSON.parse(rawToken);
    const parts = accessToken.split('.');
    if (parts.length !== 3) {
      return false;
    }
    // JWT payload 使用 base64url 编码，转换为标准 base64 后解析
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (typeof payload.exp === 'number') {
      return payload.exp * 1000 <= Date.now();
    }
  } catch (e) {
    return false;
  }
  return false;
};
