const {src, dest, watch, parallel, series} =require('gulp');

const scss = require('gulp-sass')(require("sass")); //npm i gulp-sass sass -D
const concat = require('gulp-concat'); // npm i gulp-concat -D з'єднує файли
const uglify = require('gulp-uglify-es').default;// npm i gulp-uglify-es -D для js файлів
const browserSync = require('browser-sync').create(); //npm i browser-sync -D
const autoprefixer = require('gulp-autoprefixer')
const clean = require('gulp-clean'); // npm i gulp-clean -D
const avif = require('gulp-avif'); // avif format images 
const webp = require('gulp-webp'); // webp format images
const imagemin = require('gulp-imagemin');
const newer= require('gulp-newer');
const svgSprite= require('gulp-svg-sprite');
const fonter= require('gulp-fonter');
const ttf2woff2=require("gulp-ttf2woff2");
const include = require('gulp-include');
function styles(){ //функція по зборці стилів
    return src(['app/scss/*.scss']) //додає вендерні префікси до css власт.
        .pipe(autoprefixer({ overrideBrowserslist: ['last 10 versions'] }))
        .pipe(concat('style.min.css')) //назва нового файла
        .pipe(scss()) //minification hack
        .pipe(dest('app/css'))
        .pipe(browserSync.stream()) //обновляє браузер при змінах
}
function scripts(){ //зборка скриптів (js)
    return src('app/js/main.js')
        .pipe(concat('main.min.js')) //назва нового файла
        .pipe(uglify()) //мінімізація js файла
        .pipe(dest('app/js'))
        .pipe(browserSync.stream()) //обновляє браузер при змінах
}
function watching (){ //щоб зупинити функцію треба натиснути Ctrl+C
    browserSync.init({
        server: {
            baseDir: 'app/'
        }
    });
    watch(['app/scss/*.scss'], styles); //слідкує за змінами в scss файлах
    watch(['app/images/src'], images);
    watch(['app/js/main.js'], scripts); 
    watch(['app/components/*','app/pages/*'], pages); //слідкує за змінами в js файлах
    watch(['app/*.html']).on('change', browserSync.reload); //обновляє браузер при змінах в html файлах
}

function building(){
    return src([
        'app/css/style.min.css',
        'app/images/*.*',
        '!app/images/*.svg',
        'app/images/sprite.svg',
        'app/fonts/*.*',
        'app/js/main.min.js',
        'app/**/*.html'
    ],{base: 'app'}) //збереження структури папок 
    .pipe(dest('dist'));
}
function clean_dist(){
    return src('dist')
        .pipe(clean()); //видаляє з папки
}
function images (){
    return src(['app/images/src/*.*', '!app/images/src/*.svg'])
    .pipe(newer('app/images')) //виключає файли, які вже є в папці dist
    .pipe(avif({quality: 50})) //конвертує всі файли у формат avif окрім .svg

    .pipe(src('app/images/src/*.*')) //оригінали фото 
    .pipe(newer('app/images')) 
    .pipe(webp()) //конвертує всі файли у формат webp

    .pipe(src('app/images/src/*.*'))
    .pipe(newer('app/images')) 
    .pipe(imagemin())

    .pipe(dest('app/images'))  //збереження у папку dist
}
function sprite(){
    return src("app/images/*.svg")
        .pipe(svgSprite({
            mode:{
                stack:{
                    sprite: "../sprite.svg",
                    example: true
                }
            }
        }))
        .pipe(dest('app/images')); 
}
function fonts(){
    return src('app/fonts/src/*.*')
    .pipe(fonter({
        formats: ['ttf', 'woff']
    }))
    .pipe(src("app/fonts/*.ttf"))
    .pipe(ttf2woff2())
    .pipe(dest('app/fonts'));
}
function pages(){
    return src('app/pages/*.html')
    .pipe(include({
        includePaths:'app/components'
    }))
    .pipe(dest('app'))
    .pipe(browserSync.stream());
}
exports.styles = styles;
exports.scripts = scripts;
exports.watching = watching;
exports.images=images;
exports.sprite=sprite;
exports.fonts=fonts;
exports.building=building;
exports.pages=pages;

exports.build = series(clean_dist,building); //послідовне виконання функцій
exports.default=parallel(styles,scripts,pages,watching); //паралельне виконання функцій