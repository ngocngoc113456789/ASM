<template>
  <div class="auth-container d-flex flex-column justify-content-center align-items-center min-vh-100">
    <div class="text-center mb-4">
        <h1 class="text-primary fw-bold" style="font-size: 3.5rem; letter-spacing: -2px;">facebook</h1>
        <p class="fs-4 text-dark">Kết nối với bạn bè và thế giới quanh bạn trên Facebook.</p>
    </div>

    <router-view />

    <footer class="mt-5 text-muted small text-center">
        <div class="mb-2">
            English (UK) · Tiếng Việt · 中文(简体) · Français (France)
        </div>
        <div>Meta © 2025</div>
    </footer>
  </div>
</template>

<style scoped>
.auth-container {
    background-color: #f0f2f5; /* Màu nền xám chuẩn Facebook */
    font-family: 'Segoe UI', Helvetica, Arial, sans-serif;
}
</style>