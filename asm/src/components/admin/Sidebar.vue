<template>
    <div class="d-flex flex-column flex-shrink-0 p-3 text-white bg-dark" style="width: 280px; min-height: 100vh;">
        <a href="/" class="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none">
            <span class="fs-4">Admin Page</span>
        </a>
        <hr>
        <ul class="nav nav-pills flex-column mb-auto">
            <li class="nav-item">
                <router-link to="/admin" class="nav-link text-white" active-class="active">
                    Dashboard
                </router-link>
            </li>
            <li>
                <router-link to="/admin/users" class="nav-link text-white" active-class="active">
                    Quản lý User
                </router-link>
            </li>
            <li>
                <router-link to="/admin/posts" class="nav-link text-white" active-class="active">
                    Quản lý Bài viết
                </router-link>
            </li>
        </ul>
        <hr>
        <div>
            <router-link to="/" class="btn btn-outline-light w-100">Về trang chủ</router-link>
        </div>
    </div>
</template>