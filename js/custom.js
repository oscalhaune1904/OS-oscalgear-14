// Trang chủ: mở lịch sử tư vấn từ nút tai nghe.
document.addEventListener('oscal:bind-support', function (event) {
  const { app, toggleContactHub } = event.detail;
  const headset = document.getElementById('open-header-support');
  if (headset) {
    headset.title = 'Lịch sử yêu cầu tư vấn';
    headset.setAttribute('aria-label', headset.title);
    headset.setAttribute('aria-haspopup','dialog');
    headset.setAttribute('aria-controls','consult-history-modal');
    headset.addEventListener('click', () => {
      toggleContactHub(false);
      app.toggleChatbox(false);
      app.headerHistoryOnly = true;
      app.toggleConsultHistoryModal(true);
      app.renderConsultHistory();
    });
  }
});
