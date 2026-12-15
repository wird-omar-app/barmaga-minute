# -*- coding: utf-8 -*-
"""الذكاء الاصطناعي — المستويات ٧٠١ إلى ٧٠٥."""

from newdata import L, S, Q

AI = [
    L(701, 'يعني إيه ذكاء اصطناعي', 'يعني إيه ذكاء اصطناعي؟ وخريطة الأدوات',
      'What AI actually is, and the tools map',
      'الذكاء الاصطناعي مش سحر ومش روبوت بيفكر. هو برامج بتتعلم من أمثلة كتير، وبتطلع نتيجة بتشبه الأمثلة اللي شافتها.',
      'AI is not magic and not a thinking robot. It is software trained on many examples that produces output similar to what it has seen.',
      [S('تلات حاجات الناس بتخلط بينهم', 'Three things people mix up',
         ['الذكاء الاصطناعي هو المجال كله. التعلّم الآلي جزء منه: الموديل بيتعلم من بيانات بدل ما تبرمج كل حالة بإيدك. '
          'والذكاء التوليدي (Generative AI) نوع من التعلّم الآلي بيتنبأ بالكلمة أو الصورة اللي بعدها، فبيولّد نص أو صورة جديد.',
          'لما تكتب سؤال في ChatGPT، الموديل مش بيدوّر في قاعدة بيانات ويجيب إجابة جاهزة. هو بيحسب احتمال الكلمة اللي بعدها '
          'من أنماط شافها في تدريبه. عشان كده ممكن يقول كلام مظبوط الشكل وهو غلط في المعلومة.'],
         ['AI is the whole field. Machine learning is a part of it: the model learns from data instead of you coding every case by hand. '
          'Generative AI is a kind of machine learning that predicts the next word or pixel, so it produces new text or images.',
          'When you type a question into ChatGPT, the model does not look up a ready answer in a database. It predicts the most likely next word '
          'from patterns it saw in training. That is why it can sound confident and still be wrong.']),
       S('خريطة الأدوات اللي هتشتغل بيها', 'The tools you will actually use',
         ['هتشتغل على ست أدوات مجانية في الكورس ده: ChatGPT للمحادثة والتحليل، Google AI Studio لتجربة الموديلات ووضع API key، '
          'NotebookLM لتحليل ملفاتك، Hugging Face للموديلات المفتوحة، Google Colab لتشغيل بايثون من المتصفح، وStreamlit لنشر مشروعك.'],
         ['You will use six free tools in this course: ChatGPT for chat and analysis, Google AI Studio to try models and get an API key, '
          'NotebookLM to work on your own files, Hugging Face for open models, Google Colab to run Python in the browser, and Streamlit to publish your project.'],
         ['ChatGPT — محادثة، كتابة، تحليل', 'Google AI Studio — موديلات جوجل وAPI key مجاني',
          'NotebookLM — يجاوب من ملفاتك انت', 'Hugging Face — موديلات مفتوحة',
          'Google Colab — بايثون في المتصفح', 'Streamlit — تنشر ويب أب من بايثون'],
         ['ChatGPT — chat, writing, analysis', 'Google AI Studio — Google models and a free API key',
          'NotebookLM — answers from your own files', 'Hugging Face — open models',
          'Google Colab — Python in the browser', 'Streamlit — publish a web app from Python']),
       S('إيه اللي الأداة مش هتعمله', 'What the tool will not do for you',
         ['الأداة مش هتعرف حاجة عن شغلك ولا عن عميلك إلا لو انت كتبتها. ومش هتتحقق من رقم في تقرير بدالك. '
          'القاعدة اللي هتمشي عليها: خد الأداة كمساعد سريع، وراجع أي رقم أو اسم أو قرار بنفسك قبل ما يطلع للناس.'],
         ['The tool knows nothing about your work or your customer unless you write it. And it will not verify a number in a report for you. '
          'The rule for the whole course: use it as a fast assistant, and check every number, name and decision yourself before it goes out.'])],
      ['افتح chatgpt.com واعمل حساب مجاني.', 'اسأله سؤال في مجالك واقرأ الإجابة.',
       'افتح aistudio.google.com وسجّل بنفس حساب جوجل.', 'اختار موديل Gemini واكتب نفس السؤال، وقارن.',
       'اكتب في ورقة: الفرق اللي لاحظته بين الاتنين.'],
      ['Open chatgpt.com and create a free account.', 'Ask it one question from your field and read the answer.',
       'Open aistudio.google.com and sign in with the same Google account.', 'Pick a Gemini model, ask the same question, and compare.',
       'Write down the difference you noticed between the two answers.'],
      'أكبر غلطة إنك تاخد كلام الموديل كأنه مصدر. الموديل بيولّد كلام محتمل، مش بيسحب من مصدر موثوق، فالأرقام والأسماء لازم تتأكد منها.',
      'The big mistake is treating model output as a source. The model generates likely text, it does not pull from a verified source, so check numbers and names.',
      'ChatGPT · Google AI Studio',
      'افتح ChatGPT واسأله ٣ أسئلة عن شغلك. وبعدها افتح Google AI Studio، اكتب نفس الأسئلة على موديل Gemini، واكتب في ملف نصي '
      'أي فرق في الطول أو الدقة أو الأسلوب بين الاتنين.',
      'Open ChatGPT and ask three questions about your work. Then open Google AI Studio, ask Gemini the same three, and write in a text file '
      'every difference you see in length, accuracy and tone.',
      [Q('الموديل التوليدي بيعمل إيه بالظبط؟',
         ['بيدوّر في قاعدة بيانات ويجيب الإجابة', 'بيتوقع الكلمة اللي بعدها من أنماط اتعلمها', 'بيسأل حد من الفريق'], 1,
         'التوليد تنبؤ متكرر، مش بحث في قاعدة بيانات.'),
       Q('إجابة الموديل شكلها مظبوط ومعلومتها غلط — ده اسمه إيه؟',
         ['Hallucination (تهيؤ)', 'Bug', 'Timeout'], 0,
         'التهيؤ إن الموديل يولّد معلومة غير صحيحة بثقة.'),
       Q('قبل ما رقم من الموديل يطلع في تقرير، تعمل إيه؟',
         ['تبعته زي ما هو', 'تراجعه من مصدر حقيقي', 'تغيّر الرقم شوية'], 1,
         'الأرقام دايمًا بترجع لمصدرها الأصلي.')],
      'أول مستوى في كورس الذكاء الاصطناعي: يعني إيه ذكاء اصطناعي، الفرق بينه وبين التعلّم الآلي والتوليدي، وأدوات الكورس.'),

    L(702, 'تشريح البرومبت', 'أول محادثة صح: تشريح البرومبت',
      'Your first good prompt: anatomy of a prompt',
      'البرومبت مش سؤال. البرومبت تعليمات: مين انت، عايز إيه، بأي شكل، وبأي قيود. الفرق بين برومبت وبرومبت هو الفرق بين إجابة عديمة الفايدة وإجابة تشتغل بيها.',
      'A prompt is not a question, it is a brief: who you are, what you want, in what shape, and under what limits.',
      [S('الأربع أجزاء', 'The four parts',
         ['أي برومبت شغال فيه أربع حاجات: الدور (انت مين أو الأداة تبقى مين)، المهمة (عايز إيه بالظبط)، الشكل (جدول؟ نقاط؟ إيميل؟)، '
          'والقيود (الطول، اللغة، إيه اللي ميتكتبش).'],
         ['Every working prompt has four parts: role (who you are or who the model should be), task (what exactly you want), '
          'format (table, bullets, email?), and constraints (length, language, what must not appear).'],
         ['دور: «انت محاسب في شركة صغيرة»', 'مهمة: «لخّص المصاريف دي في ٣ ملاحظات»',
          'شكل: «جدول بعمودين: البند، والملاحظة»', 'قيود: «مصري، بدون مصطلحات إنجليزية»'],
         ['Role: "You are an accountant at a small company"', 'Task: "Summarise these expenses into three notes"',
          'Format: "Two-column table: item, note"', 'Constraints: "Egyptian Arabic, no English jargon"']),
       S('مثال قبل وبعد', 'Before and after',
         ['قبل: «اكتبلي عن التسويق». ده مش برومبت، ده عنوان. الإجابة هتكون كلام عام.',
          'بعد: «انت مسوّق لمتجر ملابس أونلاين في القاهرة. اكتب ٣ أفكار منشورات لإنستجرام لجمهور ٢٠-٣٠ سنة، كل فكرة في سطرين، '
          'بلهجة مصرية، ومن غير ذكر أسعار». نفس السؤال بقى شغل قابل للتنفيذ.'],
         ['Before: "write about marketing". That is a title, not a prompt, and the answer will be generic.',
          'After: "You are a marketer for an online clothing store in Cairo. Write three Instagram post ideas for a 20-30 audience, '
          'two lines each, Egyptian dialect, no prices." The same ask became usable work.']),
       S('جرّب وعدّل', 'Iterate, do not restart',
         ['أول إجابة نادرًا ما تكون الأخيرة. بدل ما تبدأ من الأول، قول للموديل إيه الناقص: «طوّل الجزء التاني»، «شيل العام وخلّيه أرقام»، '
          '«خلي الأسلوب أبسط». التعديل على إجابة موجودة أسرع من برومبت جديد من الصفر.'],
         ['The first answer is rarely the last. Instead of starting over, tell the model what is missing: "expand part two", "drop the generic part, use numbers", '
          '"simpler wording". Editing an existing answer beats a new prompt from scratch.'])],
      ['اختار مهمة حقيقية عندك (إيميل، تلخيص، إعلان).', 'اكتب فيها الأربع أجزاء: دور، مهمة، شكل، قيود.',
       'ابعت البرومبت في ChatGPT.', 'عدّل عليه مرتين على الأقل بكلام زي «طوّل» و«اختصر» و«شيل العام».',
       'احفظ البرومبت النهائي في ملف عندك.'],
      ['Pick a real task you have (email, summary, ad).', 'Write the four parts: role, task, format, constraints.',
       'Send it in ChatGPT.', 'Refine twice at least with "expand", "shorten", "drop the generic part".',
       'Save the final prompt in a file.'],
      'البرومبت الطويل مش أحسن من القصير. البرومبت المحتوي على قيود وشكل هو اللي بيوصل. لو الإجابة عامة، المشكلة في البرومبت مش في الموديل.',
      'A longer prompt is not a better one. A prompt with constraints and a format is what lands. If the answer is generic, the prompt is the problem, not the model.',
      'ChatGPT',
      'اكتب برومبت واحد كامل الأجزاء الأربعة لمهمة حقيقية عندك، وجرّبه في ChatGPT، وعدّله مرتين، واحفظ النسخة النهائية.',
      'Write one prompt with all four parts for a real task, run it in ChatGPT, refine it twice, and save the final version.',
      [Q('إيه مش جزء من البرومبت الشغال؟',
         ['الدور', 'الشكل المطلوب', 'إنك تكتب «من فضلك» كتير'], 2,
         'الأدب مش بيغيّر النتيجة. الدور والمهمة والشكل والقيود هما اللي بيغيّروها.'),
       Q('الإجابة طلعت عامة — أول حاجة تعملها إيه؟',
         ['تغيّر الموديل', 'تضيف قيود وشكل وأمثلة', 'تكتب البرومبت بالإنجليزي'], 1,
         'العمومية بتيجي من غياب القيود والشكل.'),
       Q('«اكتبلي عن التسويق» بتفشل ليه؟',
         ['مش فيها دور ولا شكل ولا جمهور', 'فيها أخطاء إملائية', 'طويلة'], 0,
         'غياب الدور والجمهور والشكل بيخلي الإجابة عامة.')]),

    L(703, 'البرومبت المتقدم', 'البرومبت المتقدم: أمثلة وقيود وخطوات',
      'Advanced prompting: examples, constraints, step by step',
      'لما تحتاج نتيجة ثابتة الشكل، مفيش أحسن من إنك توري الموديل مثال. الأمثلة بتثبّت الأسلوب والقيود بتمنع الانحراف.',
      'When you need consistent output, show the model an example. Examples lock the style; constraints stop the drift.',
      [S('الأمثلة (Few-shot)', 'Few-shot examples',
         ['اكتب مثال أو اتنين للإجابة اللي انت عايزها بالظبط، وقول «اتبع نفس الشكل». ده بيوفر عليك شرح طويل، '
          'وبيخلّي النتيجة ثابتة لو هتعملها ٥٠ مرة.'],
         ['Write one or two examples of exactly the answer you want and say "follow the same shape". That saves a long explanation '
          'and keeps output consistent when you repeat the task 50 times.']),
       S('القيود السلبية', 'Negative constraints',
         ['قول إيه اللي ميتكتبش: «مفيش مقدمات»، «مفيش وعود»، «مفيش أرقام مش موجودة في النص». القيود السلبية أقوى من «خليها احترافية»، '
          'لأنها بتقفل مساحات محددة بدل ما تطلب وصف عام.'],
         ['Say what must not appear: "no intros", "no promises", "no numbers that are not in the text". Negative constraints beat "make it professional" '
          'because they close specific doors instead of asking for a vague quality.']),
       S('الخطوات والقوالب', 'Steps and templates',
         ['لو المهمة فيها قرارات (تحليل، مراجعة، تخطيط)، اطلب من الموديل يمشي على خطوات: «١) اقرأ، ٢) استخرج المشاكل، ٣) اقترح حلول». '
          'وبدل ما تكتب نفس البرومبت كل مرة، خلّيه قالب فيه متغيرات بين أقواس: [الجمهور]، [المنتج]، [الطول].'],
         ['For tasks with decisions (analysis, review, planning), ask the model to work in steps: "1) read, 2) list problems, 3) propose fixes". '
          'And instead of retyping the prompt, keep it as a template with variables in brackets: [audience], [product], [length].'])],
      ['خد برومبت من المستوى اللي فات وحوّله قالب بمتغيرات بين أقواس.', 'ضيف مثال إجابة واحد بالشكل اللي انت عايزه.',
       'ضيف ٣ قيود سلبية.', 'شغّله على ٣ مدخلات مختلفة وقارن الشكل.', 'احفظ القالب في ملف وسجّله باسم واضح.'],
      ['Take the prompt from the last lesson and turn it into a template with bracketed variables.', 'Add one example answer in the exact shape you want.',
       'Add three negative constraints.', 'Run it on three different inputs and compare the shape.', 'Save the template with a clear name.'],
      'القالب من غير قيود بيهرب مع الوقت. وأول ما تلاقي الإجابة اتغيّرت، القيد اللي اتنسى هو السبب في الغالب.',
      'A template without constraints drifts over time. When output changes shape, the missing constraint is usually the cause.',
      'ChatGPT · Claude',
      'اعمل قالب برومبت فيه ٣ متغيرات ومثال إجابة و٣ قيود سلبية، وجرّبه على ٣ مدخلات، واحفظه في ملف اسمه prompts.txt.',
      'Build a prompt template with three variables, one example answer and three negative constraints; test it on three inputs and save it as prompts.txt.',
      [Q('فايدة المثال في البرومبت إيه؟',
         ['بيخلّي الإجابة أطول', 'بيثبّت الشكل والأسلوب', 'بيقلل التكلفة'], 1,
         'المثال بيفتح للموديل الشكل المطلوب بدل ما يخمّنه.'),
       Q('أقوى صياغة للقيد؟',
         ['«خليها احترافية»', '«مفيش مقدمات ومفيش وعود»', '«اكتب أحسن حاجة»'], 1,
         'القيود السلبية المحددة بتقفل مساحات غلط معينة.'),
       Q('القالب بمتغيرات بيفيد في إيه؟',
         ['بيوفر كتابة نفس البرومبت كل مرة', 'بيغيّر الموديل', 'بيخلي الإجابة سرية'], 0,
         'القوالب بتخلي الشغل المتكرر أسرع وثابت.')]),

    L(704, 'AI في الشغل اليومي', 'الذكاء الاصطناعي في شغلك اليومي: تلخيص وإيميلات',
      'AI in your daily work: summaries and emails',
      'أكتر حاجة بتوفر وقت هي التلخيص والكتابة المتكررة. لو عملتها صح، بتوفر ساعة في اليوم من غير ما تفقد صوتك.',
      'The biggest time saver is summarising and repetitive writing. Done right, it saves an hour a day without losing your voice.',
      [S('تلخيص اجتماع أو ملف', 'Summarising a meeting or a file',
         ['الصق النص كامل وسأل ٣ أسئلة محددة: القرارات، المهام ومين مسؤول عنها، والمخاطر. '
          'لو طلبت «لخّص» بس، هتاخد نص مختصر مش مفيد. الأسئلة المحددة هي اللي بتطلع القيمة.'],
         ['Paste the full text and ask three specific questions: decisions, tasks with owners, and risks. '
          'Asking only "summarise" gets you a shorter text, not useful output. Specific questions pull the value out.']),
       S('إيميل بصوتك انت', 'An email in your own voice',
         ['قبل ما تطلب إيميل، ابعت للموديل ٢-٣ إيميلات كتبتهم انت وقول «ده أسلوبي». بعد كده اطلب الرد. '
          'من غير كده هتاخد إيميل إنجليزي مترجم، والناس هتحس إنه مش منك.'],
         ['Before asking for an email, send the model two or three emails you wrote and say "this is my voice". Then ask for the reply. '
          'Without that you get a translated-sounding email and people feel it is not you.']),
       S('قاعدة المراجعة', 'The review rule',
         ['أي إيميل فيه رقم، موعد، أو وعد، بيتراجع بالعين قبل الإرسال. الموديل بيخترع تفاصيل مقنعة زي «هبعتلك التقرير الخميس»، '
          'ولو بعتّه من غير مراجعة انت اللي هتتحاسب على الوعد.'],
         ['Any email with a number, a date or a promise gets read by your own eyes before sending. Models invent convincing details like '
          '"I will send the report on Thursday", and if it goes out unreviewed the promise is yours.'])],
      ['خد محضر اجتماع أو نص طويل عندك.', 'اطلب ٣ مخرجات: قرارات، مهام بمسؤول، ومخاطر.',
       'ابعت للموديل ٣ إيميلات من كتابتك واطلب منه يقلّد أسلوبك.', 'اطلب إيميل متابعة قصير للاجتماع.',
       'راجع الإيميل بالعين وشيل أي وعد أو رقم مش متأكد منه.'],
      ['Take meeting notes or a long text you have.', 'Ask for three outputs: decisions, tasks with owners, risks.',
       'Send the model three emails you wrote and ask it to copy your voice.', 'Ask for a short follow-up email for the meeting.',
       'Read the email yourself and delete any promise or number you are not sure about.'],
      'أخطر حاجة إنك تبعت إيميل فيه التزام مش موجود. راجع كل جملة فيها «هبعت» أو «هخلص» أو تاريخ.',
      'The risk is sending an email with a commitment you never made. Check every sentence with "I will send", "I will finish" or a date.',
      'ChatGPT · Gemini في Google Docs',
      'لخّص اجتماع حقيقي لـ٣ نقاط قرار و٣ مهام بمسؤول، واطلب إيميل متابعة بأسلوبك، وراجعه بالعين قبل الإرسال.',
      'Summarise a real meeting into three decisions and three tasks with owners, ask for a follow-up email in your voice, and review it before sending.',
      [Q('أحسن طريقة تطلب تلخيص مفيد؟',
         ['«لخّص»', 'تسأل أسئلة محددة: قرارات، مهام، مخاطر', 'تطلب أقصر نسخة'], 1,
         'الأسئلة المحددة هي اللي بتطلع القرار والمهمة من النص.'),
       Q('إزاي تخلي الإيميل بصوتك؟',
         ['تكتب «اكتب بأسلوبي»', 'تبعته أمثلة من إيميلاتك', 'تترجمه بعدين'], 1,
         'الأمثلة بتعلّم الموديل أسلوبك أكتر من أي وصف.'),
       Q('إيميل فيه موعد — تعمل إيه؟',
         ['تبعت على طول', 'تراجع الموعد والوعد بعينك', 'تحذف كل المواعيد'], 1,
         'الالتزامات بتتراجع قبل الإرسال دايمًا.')]),

    L(705, 'تحليل ملفات طويلة', 'تحليل ملفات ومحتوى طويل',
      'Working with long files and documents',
      'لما الملف أكبر من المحادثة، الطريقة بتتغير: بتقسّم، وبتسأل أسئلة محددة، وبتخلي الأداة ترجع للمصدر.',
      'When the file is bigger than the chat window, the method changes: split it, ask targeted questions, and make the tool cite the source.',
      [S('NotebookLM: يجاوب من ملفاتك', 'NotebookLM: answers from your files',
         ['ارفع الملفات في notebooklm.google.com، واسأل. الأداة بترجّع إجابة مع رقم الصفحة أو المقطع اللي جابت منه. '
          'ده اللي بيفرقها عن محادثة عادية: كل جملة ليها مصدر تقدر تفتحه.'],
         ['Upload files at notebooklm.google.com and ask. It answers with the page or passage it used. '
          'That is what separates it from a normal chat: every claim has a source you can open.']),
       S('لما الملف أكبر من الحد', 'When the file exceeds the limit',
         ['اقسم الملف لفصول. اسأل كل فصل لوحده بنفس ٣ أسئلة. بعدين الصق الإجابات في سؤال واحد: «قارن الملخصات دي وطلع التكرار والتعارض». '
          'التقسيم بيمنع الموديل إنه ينسى النص الأصلي ويخترع.'],
         ['Split the file by chapters, ask the same three questions per chapter, then paste the answers into one prompt: '
          '"compare these summaries and list repetition and contradictions". Splitting stops the model from losing the source and inventing.']),
       S('الأسئلة اللي بتطلع نتيجة', 'Questions that produce output',
         ['اسأل عن: الأرقام الأساسية، الافتراضات، اللي ناقص، والتعارض بين الأقسام. سؤال «إيه اللي مش موجود في الملف؟» '
          'من أقوى الأسئلة لأنه بيكشف الفراغات اللي بتضيّع وقت في المراجعة.'],
         ['Ask about: the key numbers, the assumptions, what is missing, and contradictions between sections. "What is not in this file?" '
          'is one of the strongest questions because it surfaces the gaps that cost review time.'])],
      ['نزّل ملف PDF طويل عندك (تقرير، عقد، بحث).', 'ارفعه في NotebookLM واسأله ٣ أسئلة محددة.',
       'اطلب منه يرجّع لك مكان كل معلومة.', 'اسأله: «إيه اللي مش موجود في الملف؟»',
       'اكتب ملخص صفحة واحدة بالأرقام اللي اتأكدت منها.'],
      ['Download a long PDF you have (report, contract, paper).', 'Upload it to NotebookLM and ask three specific questions.',
       'Ask it to point to where each fact came from.', 'Ask: "what is missing from this file?"',
       'Write a one-page summary with only the numbers you verified.'],
      'الموديل بيخترع صفحة أو رقم مصدر لو مش موجود. أي مصدر بيرجّعه، افتحه وشوفه قبل ما تنقله.',
      'Models invent a page or a source number when it is missing. Open every source it cites before you copy it.',
      'NotebookLM · Claude',
      'ارفع ملف طويل في NotebookLM، اسأله ٣ أسئلة محددة، واطلب مصدر كل إجابة، واكتب ملخص صفحة واحدة بأرقام متأكد منها.',
      'Upload a long file to NotebookLM, ask three specific questions, ask for the source of each answer, and write a one-page summary with verified numbers.',
      [Q('إيه اللي بيفرق NotebookLM عن محادثة عادية؟',
         ['بيجاوب من ملفاتك وبيرجّع المصدر', 'أسرع', 'بيشتغل من غير حساب'], 0,
         'الربط بالمصدر هو الفرق الحقيقي.'),
       Q('ملف أكبر من حد المحادثة — تعمل إيه؟',
         ['تقصّه وتفقد نص', 'تقسّمه فصول وتسأل كل فصل', 'تبعت أول صفحة بس'], 1,
         'التقسيم مع أسئلة ثابتة بيحفظ الدقة.'),
       Q('ليه تسأل «إيه اللي مش موجود»؟',
         ['بيكشف الفراغات والافتراضات', 'بيقصّر الوقت', 'بيخلي الإجابة أحلى'], 0,
         'الفراغات أخطر من الموجود في المراجعة.')]),
]
