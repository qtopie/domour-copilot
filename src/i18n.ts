import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  zh: {
    translation: {
      title: 'Domour Copilot',
      subtitle: '赋能工作与生活的 AI 助手',
      description: '多角色一键切换，灵感与效率随行。告别繁琐，把时间留给真正重要的人与事。',
      install: '安装指引',
      terminal: '命令行安装 (推荐)',
      manual: '手动下载',
      windows: 'Windows (PowerShell)',
      macos_linux: 'macOS / Linux (curl)',
      copy: '复制',
      copied: '已复制',
      download: '下载',
      footer: '© 2026 Domour | Domour Copilot. 保留所有权利。',
      terminal_instruction: '复制以下命令并在终端中执行：',
      manual_instruction: '选择您的平台下载安装包：',
      macos_permission_title: 'macOS 权限设置',
      macos_permission_desc: '如果安装后提示"无法验证开发者"，请在终端中执行以下命令：',
      macos_permission_cmd: 'sudo xattr -rd com.apple.quarantine /Applications/Domour\\ Copilot.app',
      privacy_policy: '隐私政策',
      terms_of_service: '服务条款',
    }
  },
  en: {
    translation: {
      title: 'Domour Copilot',
      subtitle: 'Empowering Work & Life with AI',
      description: 'Seamlessly switch across multiple roles with inspiration and efficiency. Leave trivialities behind and make time for what truly matters.',
      install: 'Installation',
      terminal: 'Terminal (Recommended)',
      manual: 'Manual Download',
      windows: 'Windows (PowerShell)',
      macos_linux: 'macOS / Linux (curl)',
      copy: 'Copy',
      copied: 'Copied',
      download: 'Download',
      footer: '© 2026 Domour | Domour Copilot. All rights reserved.',
      terminal_instruction: 'Copy and run the following command in your terminal:',
      manual_instruction: 'Choose your platform to download:',
      macos_permission_title: 'macOS Permission Setup',
      macos_permission_desc: 'If Gatekeeper shows "unverified developer", run this command in Terminal:',
      macos_permission_cmd: 'sudo xattr -rd com.apple.quarantine /Applications/Domour\\ Copilot.app',
      privacy_policy: 'Privacy Policy',
      terms_of_service: 'Terms of Service',
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: 'zh', // Set Chinese as default as requested
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    }
  });

export default i18n;
