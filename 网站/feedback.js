// 反馈表单交互脚本（数据库版）
// 提交时会把内容 POST 到后端 /api/feedback，写进 MySQL 的 feedback 表。
// 后端没启动时会提示失败，不会再"假装提交成功"。

// 后端地址：和 user-data.js 保持一致
const FEEDBACK_API = '/api/feedback';

document.addEventListener('DOMContentLoaded', function () {
    const openFeedbackBtn = document.getElementById('open-feedback');
    const feedbackModal = document.getElementById('feedback-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const cancelFeedbackBtn = document.getElementById('cancel-feedback');
    const feedbackForm = document.getElementById('feedback-form');
    const feedbackContent = document.getElementById('feedback-content');
    const charCounter = document.getElementById('char-counter');
    const successToast = document.getElementById('success-toast');

    // ---------- 弹窗开关 ----------
    function openModal() {
        if (!feedbackModal) return;
        feedbackModal.style.display = 'flex';
        const dropdown = document.querySelector('.contact-dropdown-content');
        if (dropdown) dropdown.style.display = 'none';
    }

    function closeModal() {
        if (!feedbackModal) return;
        feedbackModal.style.display = 'none';
    }

    if (openFeedbackBtn) {
        openFeedbackBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            openModal();
        });
    }
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (cancelFeedbackBtn) cancelFeedbackBtn.addEventListener('click', closeModal);

    if (feedbackModal) {
        feedbackModal.addEventListener('click', function (e) {
            if (e.target === feedbackModal) closeModal();
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && feedbackModal && feedbackModal.style.display === 'flex') {
            closeModal();
        }
    });

    // ---------- 字数统计 ----------
    if (feedbackContent && charCounter) {
        feedbackContent.addEventListener('input', function () {
            const length = this.value.length;
            charCounter.textContent = length;
            if (length > 500) {
                this.value = this.value.substring(0, 500);
                charCounter.textContent = 500;
                charCounter.style.color = '#e74c3c';
            } else if (length > 450) {
                charCounter.style.color = '#e67e22';
            } else {
                charCounter.style.color = '';
            }
        });
    }

    // ---------- 成功提示 ----------
    function showSuccessToast() {
        if (!successToast) return;
        successToast.style.display = 'block';
        setTimeout(() => { successToast.style.display = 'none'; }, 3000);
    }

    // ---------- 提交（核心改动：真的发到服务器） ----------
    if (feedbackForm) {
        feedbackForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const formData = {
                name: document.getElementById('feedback-name').value.trim(),
                email: document.getElementById('feedback-email').value.trim(),
                type: document.getElementById('feedback-type').value,
                content: document.getElementById('feedback-content').value.trim(),
                rating: document.querySelector('input[name="rating"]:checked')?.value || '未评分',
            };

            if (!formData.content) {
                alert('请填写反馈内容！');
                document.getElementById('feedback-content').focus();
                return;
            }

            const submitBtn = document.getElementById('submit-feedback');
            const originalText = submitBtn ? submitBtn.innerHTML : '';
            if (submitBtn) {
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
                submitBtn.disabled = true;
            }

            try {
                const res = await fetch(FEEDBACK_API, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData),
                });
                const data = await res.json().catch(() => ({}));

                if (!res.ok) {
                    throw new Error(data.message || `提交失败（HTTP ${res.status}）`);
                }

                showSuccessToast();
                feedbackForm.reset();
                if (charCounter) {
                    charCounter.textContent = '0';
                    charCounter.style.color = '';
                }
                closeModal();
            } catch (err) {
                alert(`提交失败：${err.message}\n请确认后端服务已启动（http://localhost:3000）`);
            } finally {
                if (submitBtn) {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // ---------- 导航栏下拉里的简易反馈框（index.html 的 simpleFeedbackForm） ----------
    const simpleForm = document.getElementById('simpleFeedbackForm');
    if (simpleForm) {
        simpleForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const textarea = simpleForm.querySelector('textarea');
            const content = textarea ? textarea.value.trim() : '';
            if (!content) {
                alert('请输入反馈内容');
                return;
            }
            try {
                const res = await fetch(FEEDBACK_API, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: '匿名用户', email: '未提供', type: '其他', content, rating: '未评分' }),
                });
                if (!res.ok) throw new Error('提交失败');
                textarea.value = '';
                alert('感谢反馈！');
            } catch (err) {
                alert('提交失败，请确认后端服务已启动（http://localhost:3000）');
            }
        });
    }

    // ---------- 下拉菜单点击外部关闭 ----------
    const dropdownContent = document.querySelector('.contact-dropdown-content');
    if (dropdownContent) {
        dropdownContent.addEventListener('click', function (e) {
            e.stopPropagation();
        });
    }
    document.addEventListener('click', function () {
        document.querySelectorAll('.contact-dropdown-content').forEach(d => {
            d.style.display = 'none';
        });
    });
});