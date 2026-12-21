import disposableDomains from './vendor/disposable-email-domains.mjs';
const blockedDomains = new Set([...disposableDomains, ...["gmail.com","googlemail.com","outlook.com","outlook.co.uk","outlook.fr","outlook.de","hotmail.com","hotmail.co.uk","hotmail.fr","hotmail.de","hotmail.it","hotmail.es","live.com","live.co.uk","live.fr","live.de","live.it","msn.com","passport.com","yahoo.com","yahoo.co.uk","yahoo.fr","yahoo.de","yahoo.ca","yahoo.com.au","yahoo.co.in","yahoo.co.jp","ymail.com","rocketmail.com","icloud.com","me.com","mac.com","aol.com","aim.com","proton.me","protonmail.com","protonmail.ch","pm.me","tutanota.com","tutamail.com","tuta.com","tuta.io","tuta.de","keemail.me","gmx.com","gmx.de","gmx.net","web.de","mail.com","email.com","usa.com","iname.com","yandex.com","yandex.ru","ya.ru","mail.ru","bk.ru","inbox.ru","list.ru","rambler.ru","qq.com","foxmail.com","163.com","126.com","sina.com","sohu.com","139.com","naver.com","daum.net","hanmail.net","fastmail.com","fastmail.fm","hey.com","zohomail.com","zoho.com","hushmail.com","inbox.com","outlook.jp","rediffmail.com"]]);

export function isBlockedBusinessEmail(email) {
  const domain = email.slice(email.lastIndexOf('@') + 1).toLowerCase();
  const labels = domain.split('.');
  if (labels.length < 2 || domain.length > 253 ||
      labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return true;
  for (let i = 0; i < labels.length - 1; i++) {
    if (blockedDomains.has(labels.slice(i).join('.'))) return true;
  }
  return false;
}
