# -*- coding: utf-8 -*-
"""فهرس الكورسات الجديدة. كل كورس بيتبني من ملف بيانات لوحده.
الكورس اللي ملفه لسه مش موجود بيتخطّى، فالتشغيل مبيقعش وانت بتكتب."""

import importlib


def _lessons(mod, name):
    m = importlib.import_module(mod)
    return getattr(m, name)


def _course(cid, name, name_en, prefix, first, icon, art, blurb, blurb_en, mods, varname):
    lessons = []
    for mod in mods:
        try:
            lessons.extend(_lessons(mod, varname))
        except ModuleNotFoundError:
            pass
    lessons.sort(key=lambda x: x['n'])
    return {
        'id': cid, 'name': name, 'name_en': name_en, 'prefix': prefix,
        'first': first, 'icon': icon, 'art': art, 'blurb': blurb,
        'blurb_en': blurb_en, 'lessons': lessons,
        'file': (lambda n, p=prefix, f=first: '%s-%02d.html' % (p, n - f + 1)),
    }


COURSES = [
    _course('ai', 'الذكاء الاصطناعي', 'Artificial Intelligence', 'ai', 701, '🤖',
            'assets/art/ai-chip.svg',
            'كورس الذكاء الاصطناعي من الصفر بالمصري: البرومبت، توليد الصور والصوت، '
            'بايثون على Colab، أول موديل تعلّم آلي، RAG ووكلاء، وأمان التطبيقات، '
            'بأدوات مجانية زي ChatGPT وGoogle AI Studio وHugging Face وStreamlit.',
            'AI from scratch: prompting, image and audio tools, Python on Colab, '
            'a first ML model, RAG and agents, and LLM app security with free tools.',
            ['nd_ai_01', 'nd_ai_02', 'nd_ai_03', 'nd_ai_04', 'nd_ai_05', 'nd_ai_06'], 'AI'),
    _course('mobile', 'مطور الموبايل', 'Mobile Developer', 'mob', 801, '📱',
            'assets/art/phone.svg',
            'كورس تطبيقات الموبايل: Flutter وDart من الصفر، واجهات وحالة وتنقل، Firebase وFirestore والإشعارات، '
            'وبناء APK ونشر على Google Play، بمشروع كامل من الفكرة للنشر.',
            'Mobile apps with Flutter and Dart: UI, state, navigation, Firebase, notifications, and shipping to Google Play.',
            ['nd_mob_01', 'nd_mob_02', 'nd_mob_03', 'nd_mob_04', 'nd_mob_05', 'nd_mob_06'], 'MOB'),
    _course('cloud', 'خبير السحابة', 'Cloud Expert', 'cld', 901, '☁️',
            'assets/art/cloud.svg',
            'كورس السحابة: Linux وSSH، سيرفر وNginx وHTTPS، Docker وCompose، IAM والتخزين، GitHub Actions وCloud Run، '
            'والتكلفة والأمان والنشر الكامل، بأدوات مجانية في البداية.',
            'Cloud from scratch: Linux, servers, Docker, IAM, CI/CD, Cloud Run, cost and security.',
            ['nd_cld_01', 'nd_cld_02', 'nd_cld_03', 'nd_cld_04', 'nd_cld_05', 'nd_cld_06'], 'CLD'),
    _course('games', 'مطور الألعاب', 'Game Developer', 'gam', 1001, '🎮',
            'assets/art/gamepad.svg',
            'كورس تطوير الألعاب: Godot وGDScript من الصفر، فيزياء ومستويات وصوت وواجهة، بكسل آرت في Krita، '
            'أول مشهد 3D، وتصدير ونشر على itch.io بلعبة كاملة.',
            'Game development with Godot and GDScript: physics, levels, audio, UI, pixel art, 3D, and publishing on itch.io.',
            ['nd_gam_01', 'nd_gam_02', 'nd_gam_03', 'nd_gam_04', 'nd_gam_05', 'nd_gam_06'], 'GAM'),
    _course('db', 'قواعد البيانات', 'Databases', 'dbs', 1101, '🗄️',
            'assets/art/database.svg',
            'كورس قواعد البيانات: PostgreSQL وSQL من الصفر، علاقات وJOIN ونوافذ وفهارس، نمذجة وتطبيع، '
            'صلاحيات وRLS ونسخ احتياطي، ومشروع قاعدة متجر كاملة على Supabase.',
            'Databases with PostgreSQL: SQL, joins, windows, indexes, modelling, RLS, backups, and a full store schema.',
            ['nd_db_01', 'nd_db_02', 'nd_db_03', 'nd_db_04', 'nd_db_05', 'nd_db_06'], 'DB'),
    _course('secadv', 'الأمن المتقدم', 'Advanced Security', 'adv', 1201, '🛡️',
            'assets/art/lock.svg',
            'كورس الأمن المتقدم: معمل آمن على جهازك، Wireshark وNmap، OWASP Top 10 عملي على DVWA وJuice Shop، '
            'كلمات المرور والتحليل الجنائي وSIEM، وتقرير اختبار اختراق احترافي — كله جوه معمل.',
            'Advanced security in a lab only: Wireshark, Nmap, OWASP Top 10 on DVWA and Juice Shop, forensics, SIEM, and a pentest report.',
            ['nd_adv_01', 'nd_adv_02', 'nd_adv_03', 'nd_adv_04', 'nd_adv_05', 'nd_adv_06'], 'ADV'),
]
