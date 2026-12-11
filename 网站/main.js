// 首页交互功能
document.addEventListener('DOMContentLoaded', function() {
    // 为五音区块添加点击效果
    const toneColumns = document.querySelectorAll('.tone-column');
    
    toneColumns.forEach(column => {
        column.addEventListener('click', function() {
            // 移除所有激活状态
            toneColumns.forEach(col => {
                col.style.transform = 'translateY(0)';
            });
            
            // 设置当前激活状态
            this.style.transform = 'translateY(-15px)';
            
            // 3秒后恢复
            setTimeout(() => {
                this.style.transform = 'translateY(-10px)';
            }, 3000);
        });
    });
    
    // 为导航栏添加激活状态
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('nav a');
    
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    
    // 初始化页面
    console.log('五音通五脏网站已加载');
});

// 说明：原来这里给导航栏'联系我们'下拉框里的小表单（#simpleFeedbackForm）绑过提交事件。
// 那个下拉框已经取消，'反馈'统一放到了「用户中心 → 设置 → 反馈」，
// 所以这段代码删掉了 —— 留着的话页面上找不到该元素，会报
// 'Cannot read properties of null'，并让后面的脚本不再执行。
