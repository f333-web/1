document.addEventListener('DOMContentLoaded', () => {
  const passages = {
    default: `كان سالم يحب القراءة كثيرًا. في كل مساءٍ يجلس بجوار النافذة، يحمل كتابًا مليئًا بالقصص. لاحظ أن أصدقاءه بدأوا يسألونه عن الحكايات، فقرر أن يروي لهم ما يتعلمه. في يوم من الأيام قرأ قصة عن طفلٍ أنقذ قطة صغيرة من المطر، فشعر سالم بفرحٍ كبير، وقرر أن يساعد الحيوانات في حيه كلما احتاجت إلى ذلك.`,
    alt1: `كانت سلمى تزور حديقة المدرسة كل صباح لتعتني بالزهور. كانت تسقيها بحذر وتزيل الأوراق اليابسة. لاحظت أن الطيور تأتي لتغني حول الأشجار، فشعرت بسعادة لأنها ساعدت في جعل المكان أجمل. قررت أن تدعو زميلاتها ليتشاركن العناية بالحديقة.`,
    alt2: `ذهب الطلاب في رحلة إلى المتحف الوطني. شاهدوا لوحات قديمة وأدوات من عصور مختلفة. لفت نظرهم تمثال لفرس من البرونز، وتعلّموا كيف يحافظ المتحف على القطع الأثرية. في نهاية الزيارة كتب كل طالب انطباعه عن أهم ما شاهده.`,
  };

  const elements = {
    passageDisplay: document.getElementById('passage-display'),
    passageEditor: document.getElementById('passage-editor'),
    applyPassage: document.getElementById('apply-passage'),
    startBtn: document.getElementById('start-btn'),
    submitBtn: document.getElementById('submit-btn'),
    timer: document.getElementById('timer'),
    questionStatus: document.getElementById('question-status'),
    questionsWrapper: document.getElementById('questions'),
    results: document.getElementById('results'),
    categoryStats: document.getElementById('category-stats'),
    duration: document.getElementById('duration'),
    studentName: document.getElementById('student-name'),
    grade: document.getElementById('grade'),
    passageSelect: document.getElementById('passage-select'),
    lockMessage: document.getElementById('lock-message'),
    pager: document.getElementById('pager'),
    questionCounter: document.getElementById('question-counter'),
    prevQuestion: document.getElementById('prev-question'),
    nextQuestion: document.getElementById('next-question'),
  };

  let countdownInterval = null;
  let testActive = false;

  const categoryTargets = {
    focus: 20,
    infer: 30,
    integrate: 30,
    evaluate: 20,
  };

  const categoryLabels = {
    focus: 'التركيز على المعلومات',
    infer: 'الاستدلال والاستنتاج',
    integrate: 'تفسير ودمج الأفكار',
    evaluate: 'فحص وتقييم النص',
  };

  const questionBank = [
    {
      id: 'q1',
      type: 'single',
      category: 'focus',
      prompt: 'ما الفكرة الرئيسة في الفقرة؟',
      options: ['حب سالم للّعب', 'حب سالم للقراءة ومشاركة القصص', 'خوف سالم من المطر', 'عدم اهتمام الأصدقاء بالقصص'],
      correct: 'حب سالم للقراءة ومشاركة القصص',
    },
    {
      id: 'q2',
      type: 'multi',
      category: 'infer',
      prompt: 'ما النتائج المترتبة على حب سالم للقراءة؟ (اختر إجابتين صحيحيتين)',
      options: [
        'أصبح لا يروي القصص لأصدقائه',
        'زاد شغفه بمساعدة الحيوانات',
        'بدأ أصدقاؤه يسألونه عن الحكايات',
        'توقف عن القراءة في المساء',
      ],
      correct: ['زاد شغفه بمساعدة الحيوانات', 'بدأ أصدقاؤه يسألونه عن الحكايات'],
    },
    {
      id: 'q3',
      type: 'dropdown',
      category: 'integrate',
      prompt: 'اختر العبارة الأنسب لإكمال الجملة: شعر سالم بفرحٍ كبير لأنه _____.',
      options: [
        'قرأ قصة مضحكة',
        'أنقذ قطة صغيرة من المطر في القصة',
        'رفض مساعدة الحيوانات',
        'قرر ترك القراءة'
      ],
      correct: 'أنقذ قطة صغيرة من المطر في القصة',
    },
    {
      id: 'q4',
      type: 'dragdrop',
      category: 'integrate',
      prompt: 'اسحب الإجابة المناسبة لكل عبارة.',
      pairs: [
        { label: 'سبب حماس سالم لمساعدة الحيوانات', correct: 'تأثره بقصة القطة' },
        { label: 'المكان الذي يجلس فيه سالم للقراءة', correct: 'بجوار النافذة' },
        { label: 'طريقة مشاركة سالم لما تعلمه', correct: 'يروي القصص لأصدقائه' },
      ],
    },
    {
      id: 'q5',
      type: 'order',
      category: 'evaluate',
      prompt: 'رتب الأحداث مع تثبيت الحدث الأول (جلس سالم بجوار النافذة).',
      fixedFirst: 'جلس سالم بجوار النافذة',
      items: [
        'قرأ قصة عن طفلٍ أنقذ قطة',
        'شعر بفرح كبير',
        'قرر مساعدة الحيوانات في الحي',
      ],
      correctOrder: [
        'جلس سالم بجوار النافذة',
        'قرأ قصة عن طفلٍ أنقذ قطة',
        'شعر بفرح كبير',
        'قرر مساعدة الحيوانات في الحي',
      ],
    },
    {
      id: 'q6',
      type: 'essay',
      category: 'evaluate',
      prompt: 'اكتب رأيك: ما أهم قيمة تعلمتها من قصة سالم؟ وكيف يمكن تطبيقها في حياتك؟',
      placeholder: 'أجب بإيجاز (يتم تصحيحه يدويًا)',
    },
  ];

  let currentQuestionIndex = 0;

  function setPassage(key) {
    const text = passages[key] || passages.default;
    elements.passageEditor.value = text;
    elements.passageDisplay.textContent = text;
  }

  function initPassage() {
    setPassage('default');
  }

  function applyPassage() {
    const text = elements.passageEditor.value.trim();
    if (!text) return;
    elements.passageDisplay.textContent = text;
  }

  function renderCategoryStats() {
    const counts = questionBank.reduce((acc, q) => {
      acc[q.category] = (acc[q.category] || 0) + 1;
      return acc;
    }, {});

    elements.categoryStats.innerHTML = '';
    Object.keys(categoryTargets).forEach((key) => {
      const total = questionBank.length;
      const percent = total ? Math.round(((counts[key] || 0) / total) * 100) : 0;
      const card = document.createElement('div');
      card.className = 'stat-card';
      card.innerHTML = `
        <div class="label">${categoryLabels[key]}</div>
        <div class="value">${percent}% / ${categoryTargets[key]}%</div>
        <div class="bar"><span style="width:${percent}%"></span></div>
      `;
      elements.categoryStats.appendChild(card);
    });
  }

  function createOptionInput(type, name, value) {
    const input = document.createElement('input');
    input.type = type;
    input.name = name;
    input.value = value;
    return input;
  }

  function renderDragDrop(questionEl, question) {
    const dragZone = document.createElement('div');
    dragZone.className = 'drag-zone';

    const bank = document.createElement('div');
    bank.className = 'drag-zone';

    const options = question.pairs.map((p) => p.correct);
    shuffleArray(options);

    question.pairs.forEach((pair, index) => {
      const target = document.createElement('div');
      target.className = 'drop-target';
      target.dataset.correct = pair.correct;
      target.dataset.id = `${question.id}-t-${index}`;
      target.innerHTML = `<span class="label">${pair.label}</span><span class="answer" aria-label="drop here"></span>`;
      addDropHandlers(target, bank);
      dragZone.appendChild(target);
    });

    options.forEach((opt, idx) => {
      const card = document.createElement('div');
      card.className = 'draggable';
      card.draggable = true;
      card.dataset.value = opt;
      card.textContent = opt;
      addDragHandlers(card);
      bank.appendChild(card);
    });

    questionEl.appendChild(dragZone);
    const bankTitle = document.createElement('div');
    bankTitle.className = 'label';
    bankTitle.style.marginTop = '8px';
    bankTitle.textContent = 'بطاقات الإجابة';
    questionEl.appendChild(bankTitle);
    questionEl.appendChild(bank);
  }

  function renderOrder(questionEl, question) {
    const list = document.createElement('ul');
    list.className = 'order-list';

    const firstItem = document.createElement('li');
    firstItem.className = 'order-item fixed';
    firstItem.textContent = question.fixedFirst;
    list.appendChild(firstItem);

    const movable = [...question.items];
    shuffleArray(movable);
    movable.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'order-item';
      li.textContent = item;
      li.draggable = true;
      addOrderHandlers(li, list);
      list.appendChild(li);
    });

    questionEl.appendChild(list);
  }

  function renderQuestions() {
    elements.questionsWrapper.innerHTML = '';
    questionBank.forEach((q, idx) => {
      const qEl = document.createElement('div');
      qEl.className = 'question';
      qEl.dataset.id = q.id;
      qEl.style.display = 'none';

      const header = document.createElement('div');
      header.className = 'question-header';
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = `س${idx + 1}`;
      const cat = document.createElement('span');
      cat.className = 'badge secondary';
      cat.textContent = categoryLabels[q.category];
      const prompt = document.createElement('div');
      prompt.textContent = q.prompt;
      header.append(badge, cat, prompt);
      qEl.appendChild(header);

      if (q.type === 'single') {
        const opts = document.createElement('div');
        opts.className = 'options';
        q.options.forEach((opt) => {
          const item = document.createElement('label');
          item.className = 'option-item';
          const input = createOptionInput('radio', q.id, opt);
          item.append(input, document.createTextNode(opt));
          opts.appendChild(item);
        });
        qEl.appendChild(opts);
      }

      if (q.type === 'multi') {
        const opts = document.createElement('div');
        opts.className = 'options';
        q.options.forEach((opt) => {
          const item = document.createElement('label');
          item.className = 'option-item';
          const input = createOptionInput('checkbox', q.id, opt);
          item.append(input, document.createTextNode(opt));
          opts.appendChild(item);
        });
        qEl.appendChild(opts);
      }

      if (q.type === 'dropdown') {
        const select = document.createElement('select');
        select.className = 'dropdown';
        select.name = q.id;
        select.innerHTML = '<option value="">اختر الإجابة</option>';
        q.options.forEach((opt) => {
          const option = document.createElement('option');
          option.value = opt;
          option.textContent = opt;
          select.appendChild(option);
        });
        qEl.appendChild(select);
      }

      if (q.type === 'essay') {
        const textarea = document.createElement('textarea');
        textarea.name = q.id;
        textarea.rows = 4;
        textarea.placeholder = q.placeholder || '';
        textarea.className = 'field-input';
        qEl.appendChild(textarea);
      }

      if (q.type === 'dragdrop') {
        renderDragDrop(qEl, q);
      }

      if (q.type === 'order') {
        renderOrder(qEl, q);
      }

      elements.questionsWrapper.appendChild(qEl);
    });
    currentQuestionIndex = 0;
    showQuestion(currentQuestionIndex);
    updatePager();
  }

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  function addDragHandlers(el) {
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', el.dataset.value);
    });
  }

  function addDropHandlers(target, bank) {
    target.addEventListener('dragover', (e) => {
      e.preventDefault();
    });
    target.addEventListener('drop', (e) => {
      e.preventDefault();
      const value = e.dataTransfer.getData('text/plain');
      if (!value) return;
      target.querySelector('.answer').textContent = value;
      target.dataset.chosen = value;
    });

    // allow returning cards to bank
    bank.addEventListener('dragover', (e) => e.preventDefault());
    bank.addEventListener('drop', (e) => {
      e.preventDefault();
    });
  }

  function addOrderHandlers(item, list) {
    item.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', item.textContent);
      item.classList.add('dragging');
    });
    item.addEventListener('dragend', () => item.classList.remove('dragging'));

    list.addEventListener('dragover', (e) => {
      e.preventDefault();
      const dragging = list.querySelector('.dragging');
      if (!dragging) return;
      const afterElement = getDragAfterElement(list, e.clientY);
      if (afterElement == null) {
        list.appendChild(dragging);
      } else {
        list.insertBefore(dragging, afterElement);
      }
    });
  }

  function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.order-item:not(.dragging):not(.fixed)')];
    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) {
        return { offset, element: child };
      }
      return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }

  function startTimer(minutes) {
    clearInterval(countdownInterval);
    let remaining = minutes * 60;
    testActive = true;
    updateTimerDisplay(remaining);
    countdownInterval = setInterval(() => {
      remaining -= 1;
      updateTimerDisplay(remaining);
      if (remaining <= 0) {
        clearInterval(countdownInterval);
        endTest('انتهى الوقت');
      }
    }, 1000);
  }

  function updateTimerDisplay(seconds) {
    const m = Math.max(0, Math.floor(seconds / 60));
    const s = Math.max(0, seconds % 60);
    elements.timer.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function disableAllInputs() {
    testActive = false;
    elements.submitBtn.disabled = true;
    elements.startBtn.disabled = true;
    elements.applyPassage.disabled = true;
    elements.passageEditor.disabled = true;
    [elements.studentName, elements.grade, elements.duration].forEach((el) => { el.disabled = true; });
    elements.questionsWrapper.querySelectorAll('input, select, textarea, button').forEach((el) => {
      el.disabled = true;
    });
  }

  function endTest(reason) {
    disableAllInputs();
    elements.questionStatus.textContent = reason;
  }

  function evaluate() {
    let score = 0;
    let total = 0;
    const feedbackItems = [];

    questionBank.forEach((q) => {
      if (q.type === 'single') {
        total += 1;
        const chosen = document.querySelector(`input[name="${q.id}"]:checked`);
        const correct = chosen && chosen.value === q.correct;
        if (correct) score += 1;
        feedbackItems.push(formatFeedback(q, correct));
      }
      if (q.type === 'multi') {
        total += 1;
        const chosen = [...document.querySelectorAll(`input[name="${q.id}"]:checked`)].map((c) => c.value);
        const correctSet = new Set(q.correct);
        const chosenSet = new Set(chosen);
        const correct = chosenSet.size === correctSet.size && [...correctSet].every((v) => chosenSet.has(v));
        if (correct) score += 1;
        feedbackItems.push(formatFeedback(q, correct));
      }
      if (q.type === 'dropdown') {
        total += 1;
        const val = document.querySelector(`select[name="${q.id}"]`).value;
        const correct = val === q.correct;
        if (correct) score += 1;
        feedbackItems.push(formatFeedback(q, correct));
      }
      if (q.type === 'dragdrop') {
        total += 1;
        const targets = [...document.querySelectorAll(`[data-id^="${q.id}-t-"]`)];
        const correct = targets.every((t) => t.dataset.chosen === t.dataset.correct);
        if (correct) score += 1;
        feedbackItems.push(formatFeedback(q, correct));
      }
      if (q.type === 'order') {
        total += 1;
        const listItems = [...document.querySelector(`[data-id="${q.id}"]`).querySelectorAll('.order-item')];
        const sequence = listItems.map((li) => li.textContent.trim());
        const correct = sequence.length === q.correctOrder.length && sequence.every((v, i) => v === q.correctOrder[i]);
        if (correct) score += 1;
        feedbackItems.push(formatFeedback(q, correct));
      }
      if (q.type === 'essay') {
        feedbackItems.push(`سؤال مقالي (${q.prompt}): سيتم التصحيح يدويًا.`);
      }
    });

    const percent = Math.round((score / Math.max(1, total)) * 100);
    elements.results.style.display = 'block';
    elements.results.textContent = `الدرجة الموضوعية: ${score} / ${total} (${percent}%). الأسئلة المقالية تُصحح يدويًا.`;
    elements.results.className = 'feedback';
    return feedbackItems;
  }

  function formatFeedback(question, correct) {
    return `${correct ? '✔' : '✖'} ${question.prompt}`;
  }

  function handleSubmit() {
    if (!testActive) return;
    if (!confirm('هل أنت متأكد من إرسال الاختبار؟ لن تتمكن من التعديل بعد الإرسال.')) return;
    const feedback = evaluate();
    endTest('تم الإرسال');
    console.log('تفاصيل التصحيح:', feedback);

    const name = elements.studentName.value.trim() || 'طالب';
    const grade = elements.grade.value || 'غير محدد';
    const scoreText = elements.results.textContent;
    const subject = encodeURIComponent(`نتيجة اختبار الفهم - ${name}`);
    const body = encodeURIComponent(
      `الاسم: ${name}\nالصف: ${grade}\n${scoreText}\n---\nأُرسلت النتيجة من منصة اختبار الفهم القرائي.`
    );
    window.location.href = `mailto:kamel.fawwzia333@gmail.com?subject=${subject}&body=${body}`;
  }

  function showQuestion(index) {
    const cards = [...elements.questionsWrapper.children];
    cards.forEach((card, i) => {
      card.style.display = i === index ? 'block' : 'none';
    });
    elements.questionStatus.textContent = `السؤال ${index + 1} من ${questionBank.length}`;
    updatePager();
  }

  function updatePager() {
    const total = questionBank.length;
    elements.questionCounter.textContent = `${currentQuestionIndex + 1} / ${total}`;
    elements.prevQuestion.disabled = currentQuestionIndex === 0;
    elements.nextQuestion.textContent = currentQuestionIndex === total - 1 ? 'إرسال' : 'التالي';
  }

  function goPrev() {
    if (currentQuestionIndex === 0) return;
    currentQuestionIndex -= 1;
    showQuestion(currentQuestionIndex);
  }

  function goNext() {
    const isLast = currentQuestionIndex === questionBank.length - 1;
    if (isLast) {
      handleSubmit();
      return;
    }
    currentQuestionIndex += 1;
    showQuestion(currentQuestionIndex);
  }

  function startTest() {
    const name = elements.studentName.value.trim();
    const grade = elements.grade.value;
    const duration = Number(elements.duration.value);

    if (!name || !grade || !duration) {
      alert('يرجى إدخال الاسم، الصف، ومدة الاختبار.');
      return;
    }

    renderQuestions();
    elements.questionStatus.textContent = 'الأسئلة جاهزة، يمكنك البدء.';
    elements.submitBtn.disabled = false;
    elements.startBtn.disabled = true;
    elements.results.style.display = 'none';
    elements.results.textContent = '';
    elements.lockMessage.style.display = 'none';
    elements.questionsWrapper.style.display = 'flex';
    elements.pager.style.display = 'flex';
    startTimer(duration);
  }

  elements.applyPassage.addEventListener('click', applyPassage);
  elements.passageSelect.addEventListener('change', (e) => setPassage(e.target.value));
  elements.startBtn.addEventListener('click', startTest);
  elements.submitBtn.addEventListener('click', handleSubmit);
  elements.prevQuestion.addEventListener('click', goPrev);
  elements.nextQuestion.addEventListener('click', goNext);

  initPassage();
  renderCategoryStats();
  updateTimerDisplay(Number(elements.duration.value) * 60);
  elements.lockMessage.style.display = 'block';
});
