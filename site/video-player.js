// 视频播放器控制脚本 - 优化版
document.addEventListener('DOMContentLoaded', function() {
    const videoPlayer = document.getElementById('local-video-player');
    const videoContainer = document.querySelector('.song-video');
    
    // 设置视频默认静音
    videoPlayer.muted = true;
    
    // 隐藏自定义控制栏，使用浏览器原生控制
    const customControls = document.querySelector('.video-controls');
    if (customControls) {
        customControls.style.display = 'none';
    }
    
    // 显示浏览器原生控制栏
    videoPlayer.controls = true;
    
    // 点击视频容器进入全屏
    videoContainer.addEventListener('click', function(e) {
        // 防止点击事件冒泡到视频本身
        if (e.target === videoPlayer) {
            return;
        }
        
        // 如果视频没有全屏，则进入全屏
        if (!document.fullscreenElement) {
            enterFullscreen(videoPlayer);
        }
    });
    
    // 监听全屏变化
    document.addEventListener('fullscreenchange', function() {
        const fullscreenBtn = document.getElementById('fullscreen-btn');
        if (!document.fullscreenElement) {
            if (fullscreenBtn) {
                fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
            }
        }
    });
    
    // 进入全屏函数
    function enterFullscreen(element) {
        if (element.requestFullscreen) {
            element.requestFullscreen();
        } else if (element.webkitRequestFullscreen) {
            element.webkitRequestFullscreen();
        } else if (element.msRequestFullscreen) {
            element.msRequestFullscreen();
        }
    }
    
    // 退出全屏函数
    function exitFullscreen() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }
    
    // 视频播放错误处理
    videoPlayer.addEventListener('error', function(e) {
        console.error('视频加载错误:', e);
        
        // 显示错误信息
        const errorMessage = document.createElement('div');
        errorMessage.className = 'video-error';
        errorMessage.innerHTML = `
            <p><i class="fas fa-exclamation-triangle"></i> 视频加载失败</p>
            <p>可能的原因：</p>
            <ul>
                <li>视频文件不存在</li>
                <li>视频文件路径错误</li>
                <li>视频格式不支持</li>
            </ul>
            <p>请检查视频文件是否存在于videos文件夹中</p>
        `;
        videoContainer.appendChild(errorMessage);
    });
    
    // 视频加载完成时自动显示
    videoPlayer.addEventListener('loadeddata', function() {
        console.log('视频加载完成');
    });
    
    // 视频加载时显示加载指示器
    videoPlayer.addEventListener('waiting', function() {
        // 可以在这里添加加载动画
    });
    
    videoPlayer.addEventListener('canplay', function() {
        // 可以在这里移除加载动画
    });
});

