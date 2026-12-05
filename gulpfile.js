
const { src, dest, watch, parallel, series } = require('gulp');

const scss = require('gulp-sass')(require("sass")); // npm i gulp-sass sass -D
const concat = require('gulp-concat'); // npm i gulp-concat -D
const uglify = require('gulp-uglify-es').default; // npm i gulp-uglify-es -D
const browserSync = require('browser-sync').create(); // npm i browser-sync -D
const autoprefixer = require('gulp-autoprefixer');
const clean = require('gulp-clean'); // npm i gulp-clean -D
const avif = require('gulp-avif');
const webp = require('gulp-webp');
const imagemin = require('gulp-imagemin');
const newer = require('gulp-newer');
const fonter = require('gulp-fonter');
const ttf2woff2 = require('gulp-ttf2woff2');
const include = require('gulp-include');

// Збірка стилів
function styles() {
    return src(['app/scss/*.scss'])
        .pipe(concat('style.scss'))
        .pipe(scss())
        .pipe(autoprefixer({ overrideBrowserslist: ['last 10 versions'] }))
        .pipe(concat('style.min.css'))
        .pipe(dest('app/css'))
        .pipe(browserSync.stream());
}

// Збірка скриптів
function scripts() {
    return src('app/js/main.js')
        .pipe(concat('main.min.js'))
        .pipe(uglify())
        .pipe(dest('app/js'))
        .pipe(browserSync.stream());
}

// Локальний сервер та відстеження змін
function watching() {
    browserSync.init({
        server: {
            baseDir: 'app/'
        }
    });

    watch(['app/scss/*.scss'], styles);
    watch(['app/images/src'], images);
    watch(['app/js/main.js'], scripts);
    watch(['app/components/*', 'app/pages/*'], pages);
    watch(['app/*.html']).on('change', browserSync.reload);
}

// Копіювання готових файлів у dist
function building() {
    return src([
        'app/css/style.min.css',
        'app/images/**/*.*',
        '!app/images/stack/**',
        'app/fonts/*.*',
        'app/js/main.min.js',
        'app/**/*.html'
    ], { base: 'app' })
        .pipe(dest('dist'));
}

// Очищення папки dist
function clean_dist() {
    return src('dist', { allowEmpty: true })
        .pipe(clean());
}

// Оптимізація та конвертація зображень
function images() {
    return src(['app/images/src/*.*', '!app/images/src/*.svg'])
        .pipe(newer('app/images'))
        .pipe(avif({ quality: 50 }))

        .pipe(src('app/images/src/*.*'))
        .pipe(newer('app/images'))
        .pipe(webp())

        .pipe(src('app/images/src/*.*'))
        .pipe(newer('app/images'))
        .pipe(imagemin())

        .pipe(dest('app/images'));
}

// Конвертація шрифтів
function fonts() {
    return src('app/fonts/src/*.*')
        .pipe(fonter({
            formats: ['ttf', 'woff']
        }))
        .pipe(src('app/fonts/*.ttf'))
        .pipe(ttf2woff2())
        .pipe(dest('app/fonts'));
}

// Збірка HTML-сторінок із компонентів
function pages() {
    return src('app/pages/*.html')
        .pipe(include({
            includePaths: 'app/components'
        }))
        .pipe(dest('app'))
        .pipe(browserSync.stream());
}

// Експорт завдань
exports.styles = styles;
exports.scripts = scripts;
exports.watching = watching;
exports.images = images;
exports.fonts = fonts;
exports.building = building;
exports.pages = pages;

// Повна збірка проєкту
exports.build = series(
    clean_dist,
    parallel(styles, scripts, pages, images, fonts),
    building
);

// Запуск локального сервера
exports.default = parallel(styles, scripts, pages, watching);
