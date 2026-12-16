# Changelog

## [0.7.0](https://github.com/Saladikhanov/cutler_integration/compare/cutler-v0.6.0...cutler-v0.7.0) (2026-12-16)


### Features

* **health:** private Telegram health alerts ([aea1c48](https://github.com/Saladikhanov/cutler_integration/commit/aea1c48a1535e5514811e2bc39bdacd8947046f6))
* **health:** send grouped Telegram alerts for server, webhook and CMS read errors ([1da07e9](https://github.com/Saladikhanov/cutler_integration/commit/1da07e96ba977dcae854d176c2ac419bfdb21055))
* **hero:** black sides on the 3D wordmark ([5eb0389](https://github.com/Saladikhanov/cutler_integration/commit/5eb0389d39b388dab19bf6c83b0baa16627e16f2))
* **hero:** black sides on the 3D wordmark ([48a9870](https://github.com/Saladikhanov/cutler_integration/commit/48a9870d080806f7793e86a4c2ab762e02ce6ac0))
* **home:** see-through header over the hero photo on phones ([09c1815](https://github.com/Saladikhanov/cutler_integration/commit/09c1815a429ba8fa3f2c672a78af25e4bb3e808f))
* **home:** see-through header over the hero photo on phones ([464ad85](https://github.com/Saladikhanov/cutler_integration/commit/464ad85c6da5443e64820b34c88aa05749c895c0))
* **map:** add a parking pin with its spot count, controlled from Sanity ([83ab2f7](https://github.com/Saladikhanov/cutler_integration/commit/83ab2f7a93ce8d16776e4c3b0b14f0c3cf01383c))
* **map:** add a parking pin with its spot count, controlled from Sanity ([c54a57e](https://github.com/Saladikhanov/cutler_integration/commit/c54a57e3060c2475335498fc879f8a821e6f72de))
* **seo:** barber pages without JS, Person data, llms.txt, AI crawler rules ([701cb28](https://github.com/Saladikhanov/cutler_integration/commit/701cb283cebd36ae359b6628829d938d73fedd5f))
* **seo:** canonical, hreflang, sitemap and robots on the site address ([dc84258](https://github.com/Saladikhanov/cutler_integration/commit/dc842585fa3b5676efdabd5450cf58ce083209d8))
* **seo:** production domain setup, sharing tags and business structured data ([363dc25](https://github.com/Saladikhanov/cutler_integration/commit/363dc25400707b8853e2ac13c8ab1c69de4dbc3d))
* **seo:** render barber pages without JS, add Person data, llms.txt and AI crawler rules ([9896a93](https://github.com/Saladikhanov/cutler_integration/commit/9896a93ce8213811ed4a503186b49998ee6de372))
* **seo:** sharing tags, logo share card and business structured data ([b60ce27](https://github.com/Saladikhanov/cutler_integration/commit/b60ce27ab01f18116f81f0fab764a096413c397a))


### Bug Fixes

* **health:** start the alert send without waiting for it in onRequestError ([e51a098](https://github.com/Saladikhanov/cutler_integration/commit/e51a098cc830352a755c351638a57ba96de368b1))
* **hero:** start the 3D upgrade 1 s after load ([9486d6d](https://github.com/Saladikhanov/cutler_integration/commit/9486d6d321eb594eb144bbca017cb40f83a5a0a1))
* **hero:** start the 3D upgrade on mouse move and after 4 s ([1dfbf3b](https://github.com/Saladikhanov/cutler_integration/commit/1dfbf3b2b24dad33aa3d36786590615cb2dbf2c2))
* **hero:** start the 3D upgrade sooner ([c68835d](https://github.com/Saladikhanov/cutler_integration/commit/c68835d19315ca2c9e2801dd25996b0130168313))
* **hero:** use path.toShapes() instead of the deprecated SVGLoader.createShapes ([c1f1b84](https://github.com/Saladikhanov/cutler_integration/commit/c1f1b8467a699c78ef8add9e57692e766b10ce2b))
* **home:** let the 3D wordmark run at a steady 30 fps ([5029f0e](https://github.com/Saladikhanov/cutler_integration/commit/5029f0e32b78bb5703a3a7475266c5c0cfafb956))
* **home:** show the 3D wordmark on iPhone by dropping the photo 3D canvas ([bdd019c](https://github.com/Saladikhanov/cutler_integration/commit/bdd019c32a79282fcdcda34426f7f90f9a0392a9))
* **home:** show the 3D wordmark on iPhone by dropping the photo 3D canvas ([67ba345](https://github.com/Saladikhanov/cutler_integration/commit/67ba3457334da8bb083943f87cc740a4e44784af))


### Performance Improvements

* **booking:** load the EasyWeek widget on first interaction ([3c8548c](https://github.com/Saladikhanov/cutler_integration/commit/3c8548c2afb4e3c2a5636eea2dd91d6d7b2c84c0))
* **booking:** load the EasyWeek widget on first interaction, fix language link name ([40e8680](https://github.com/Saladikhanov/cutler_integration/commit/40e86802f7997d1c01ac6248caa845c7c70074c5))
* drop cyrillic-ext fonts, unused easyweek preconnect and oversize team photo sizes ([4a706b1](https://github.com/Saladikhanov/cutler_integration/commit/4a706b157ca083f07b6a13be7d644fffb894fd82))
* **hero:** defer the three.js 3D upgrade ([e1e2d4a](https://github.com/Saladikhanov/cutler_integration/commit/e1e2d4a2c9f4c8ad842f860f7380ec922726d351))
* **hero:** drop body font preload and lower hero image quality to 60 ([e899c46](https://github.com/Saladikhanov/cutler_integration/commit/e899c469b99e08cefd15af707a5e804511284fce))
* **hero:** fixed first photo, one preload ([bd9d7cf](https://github.com/Saladikhanov/cutler_integration/commit/bd9d7cfcddfddef236fabc747f1fe02dba19dd88))
* **hero:** lighter preloads for simulated LCP ([7e60700](https://github.com/Saladikhanov/cutler_integration/commit/7e60700f84cb55c68172de35f657ffa1733a4e15))
* **hero:** load the shown home photo eagerly at high priority ([726ad1d](https://github.com/Saladikhanov/cutler_integration/commit/726ad1df299b9aba4cbea41a36b474dbae7baa95))
* **hero:** make every home hero photo discoverable and high priority ([9abc4bb](https://github.com/Saladikhanov/cutler_integration/commit/9abc4bbbafba016cdd9a8054e130aa62f35cf2e1))
* **hero:** make every home hero photo discoverable and high priority ([6d76984](https://github.com/Saladikhanov/cutler_integration/commit/6d769846ad93578e365cd625c32f38ea910098de))
* **hero:** preload hero photos at high priority ([3272f9f](https://github.com/Saladikhanov/cutler_integration/commit/3272f9fc3cc14b4a671ce960e705d49027b297c5))
* **hero:** preload hero photos at high priority and drop the below-fold card preload ([7fa7ecd](https://github.com/Saladikhanov/cutler_integration/commit/7fa7ecd3c81e5a82cfb5baa3d2ce314da1bee593))
* **hero:** prioritise the home photo that is shown first ([d1038bd](https://github.com/Saladikhanov/cutler_integration/commit/d1038bd8baa00f6fcdefa9b02b53307a0e3bbb8a))
* **hero:** start on the first photo and preload only it ([c920cb3](https://github.com/Saladikhanov/cutler_integration/commit/c920cb3e0f6dcbcd8c75adf9e3ddb593a48d75b3))
* **hero:** start the 3D upgrade on first interaction or after 10 s ([215d0e2](https://github.com/Saladikhanov/cutler_integration/commit/215d0e24e58c62e8e25b7549642315568772848d))
* trim font preloads, unused preconnect, team photo sizes ([a4c7f38](https://github.com/Saladikhanov/cutler_integration/commit/a4c7f38569d496567ecb1c7e8600f795476e2bbf))

## [0.6.0](https://github.com/Saladikhanov/cutler_integration/compare/cutler-v0.5.0...cutler-v0.6.0) (2026-12-02)


### Features

* **home:** show customer reviews from EasyWeek on the home page ([6bbf5d3](https://github.com/Saladikhanov/cutler_integration/commit/6bbf5d3d3fb65bdb03e8331ce024fae6bcc1ce46))
* **home:** show customer reviews from EasyWeek on the home page ([a991e47](https://github.com/Saladikhanov/cutler_integration/commit/a991e4770dceae4a642b2a5ba318dea037122431))


### Bug Fixes

* **home:** finish the hero photo wipe at the end of the transition ([5a6d0ee](https://github.com/Saladikhanov/cutler_integration/commit/5a6d0ee6a241c2a86945b8afc453c5c29638f4f2))
* **home:** finish the hero photo wipe at the end of the transition ([220f04d](https://github.com/Saladikhanov/cutler_integration/commit/220f04da774e8df78f8ffbbdd09638ffa8c39036))
* **home:** load sharper photos for the 3D hero canvas ([cfbb023](https://github.com/Saladikhanov/cutler_integration/commit/cfbb023b0bd7d1433fef7e58802318d35e457380))
* **home:** make the wordmark roll again and stop the flash when coming back to the home page ([addf33a](https://github.com/Saladikhanov/cutler_integration/commit/addf33ae3204563bbb2a2c3b7e0bd667ca57223a))
* **home:** no flash of the header logo and bottom bar when coming back with Back ([2e33e47](https://github.com/Saladikhanov/cutler_integration/commit/2e33e47835f181a4c7f1c44a7d988f4cf496d631))
* **home:** stop back-navigation flash and sharpen 3D hero photos ([30d8709](https://github.com/Saladikhanov/cutler_integration/commit/30d8709133977110585986fa8db29d7beadc4fb9))
* **home:** stop the header logo and bottom bar flashing when coming back with Back ([badc96e](https://github.com/Saladikhanov/cutler_integration/commit/badc96ed1b85d984a1e21b86bc022e396ec87ffe))
* **home:** wordmark roll and no flash when coming back to the home page ([b3aac3e](https://github.com/Saladikhanov/cutler_integration/commit/b3aac3e0ca7cda66de953b7b51960ffa4145d7f3))

## [0.5.0](https://github.com/Saladikhanov/cutler_integration/compare/cutler-v0.4.0...cutler-v0.5.0) (2026-12-02)


### Features

* **footer:** add copyright, phone, address and a privacy policy page ([7d7e169](https://github.com/Saladikhanov/cutler_integration/commit/7d7e169cc7da2c2b9796f6491a1163a7003d9de7))
* **footer:** copyright, phone, address and privacy policy ([ea4222d](https://github.com/Saladikhanov/cutler_integration/commit/ea4222df34f04e23ccbf6a9199274b233e2a35f6))


### Bug Fixes

* **barbers:** start the page entrance when the picture arrives, and keep the swipe row place ([2ddfd7f](https://github.com/Saladikhanov/cutler_integration/commit/2ddfd7f62fabcf1dee08415423883536a43bd462))
* **home:** keep the flat wordmark from showing behind the 3D roll ([7f4019b](https://github.com/Saladikhanov/cutler_integration/commit/7f4019b30caa9c94743460fd92ebe3332a51cb95))
* **home:** render the first-load inline scripts only on a full page load ([83b8296](https://github.com/Saladikhanov/cutler_integration/commit/83b82966a68285d9aa3c2067dce9e4d7fd7a42b7))
* wordmark roll, barber page entrance and swipe row position ([1f5f5c9](https://github.com/Saladikhanov/cutler_integration/commit/1f5f5c99c254f487c5c21da8d8656fb2a8695c99))

## [0.4.0](https://github.com/Saladikhanov/cutler_integration/compare/cutler-v0.3.0...cutler-v0.4.0) (2026-12-02)


### Features

* **home:** optional 3D hero wordmark for capable devices ([e9c0331](https://github.com/Saladikhanov/cutler_integration/commit/e9c033164c47351335ce880f38ee91f8484bbda5))
* **home:** optional 3D hero wordmark for capable devices ([915d2b7](https://github.com/Saladikhanov/cutler_integration/commit/915d2b70e9633f5558b48d9c036394ed8fbdcfd9))

## [0.3.0](https://github.com/Saladikhanov/cutler_integration/compare/cutler-v0.2.0...cutler-v0.3.0) (2026-12-02)


### Features

* **barbers:** add a brand loader so the footer stays put while loading ([837ede1](https://github.com/Saladikhanov/cutler_integration/commit/837ede16414f0ee21f60705ec72d8e87ce1ce5fe))
* **brand:** add favicon, SVG icon and Apple touch icon ([f9d7a6f](https://github.com/Saladikhanov/cutler_integration/commit/f9d7a6fbeca17a3e8fef2eba6f56791df6c2bbc3))
* **brand:** move the accent to #FFA500 and draw the loader and map marker from the token ([982e8e6](https://github.com/Saladikhanov/cutler_integration/commit/982e8e6ece4e8cdcbd51820273dc471426e31e99))
* **directions:** add a Get directions menu to the header and contact section ([6595dc4](https://github.com/Saladikhanov/cutler_integration/commit/6595dc40bf6dec4d1a0a56bca113cad61c025d63))
* Get directions menus and an interactive shop map ([9aa0980](https://github.com/Saladikhanov/cutler_integration/commit/9aa0980d931b8919d4fba2b8bf0f141cf3d553e9))
* **header:** show one logo at a time and bring the header wordmark in letter by letter ([9bf5adb](https://github.com/Saladikhanov/cutler_integration/commit/9bf5adb1d0d07746963258be408e221648f6148d))
* **home:** hero rework, one logo at a time, random photos, orange accent ([e3145bf](https://github.com/Saladikhanov/cutler_integration/commit/e3145bfc255d302c56c8da1b4fb9e119558e7490))
* **home:** one full-bleed photo behind a white sign on phones, smaller frame on wide screens ([a844081](https://github.com/Saladikhanov/cutler_integration/commit/a8440819b8ef48a684dfdce4d7a4e92fe66f451f))
* **home:** show the hero photos in a random order and crop them at the Studio focus point ([4a95c91](https://github.com/Saladikhanov/cutler_integration/commit/4a95c913a2792c726d6013000ed2b8c10f55b176))
* **map:** add an interactive shop map and reorganise the contact section ([cdd100b](https://github.com/Saladikhanov/cutler_integration/commit/cdd100b5a93f57e6bcc2f7c2083b02c2b999a0ba))


### Bug Fixes

* **booking:** reset the widget route before each opening ([fed6764](https://github.com/Saladikhanov/cutler_integration/commit/fed676477155c89da9961c07e154d0accfdc0d3e))
* widget route reset, favicon, barber page loader, Studio host ([fbb272a](https://github.com/Saladikhanov/cutler_integration/commit/fbb272ad3f2f37ba86d4f2c116461969c7c17913))

## [0.2.0](https://github.com/Saladikhanov/cutler_integration/compare/cutler-v0.1.0...cutler-v0.2.0) (2026-11-24)


### Features

* add button, container and visually hidden components ([aa6f79b](https://github.com/Saladikhanov/cutler_integration/commit/aa6f79bccee182fda1a8e4a7b7490e7f7602a43f))
* add design tokens for color, typography and the fade gradient ([ba54ded](https://github.com/Saladikhanov/cutler_integration/commit/ba54ded9ac74acd77a447a9e04bcf003d0379c19))
* add GA4 analytics behind a consent banner ([0202935](https://github.com/Saladikhanov/cutler_integration/commit/020293525e6d9b7d7ee91ec675525c0dc1ef0ee7))
* add light and dark themes with a pre-paint script and a toggle ([8c1d679](https://github.com/Saladikhanov/cutler_integration/commit/8c1d679f7d9599dcc021a430fa8dd95b06dc9682))
* add Sanity queries with cache tags and the revalidation webhook ([f0e4a39](https://github.com/Saladikhanov/cutler_integration/commit/f0e4a39512c58ab659a81bd7a36eaad3c7599433))
* add the booking widget loader, intents and message handling ([227a8ce](https://github.com/Saladikhanov/cutler_integration/commit/227a8ceb6d1e6fa9e9085b0b9164a3c587ffba71))
* add the contact section and the phone Book and Call bar ([5811eb0](https://github.com/Saladikhanov/cutler_integration/commit/5811eb02ab6ce34d1fa7a1fdf5f8bb182e6c5209))
* add the home hero, header, footer and booking button ([fe16901](https://github.com/Saladikhanov/cutler_integration/commit/fe169013738e1ca414230949bf9cc19c382d18a6))
* add the language switcher and a localized not-found page ([8f620af](https://github.com/Saladikhanov/cutler_integration/commit/8f620af7e9486b29815f3455afe2fc5617e1db44))
* add the Sanity Studio with two-language schemas ([c56692d](https://github.com/Saladikhanov/cutler_integration/commit/c56692dcbfc60343e97e38390939a3f31b084a49))
* add the services section, a hero photo slot, and a square borderless look ([3eda031](https://github.com/Saladikhanov/cutler_integration/commit/3eda031c5d37d267ba546d77bd4dc21a9d83e72a))
* add the styles, copy and spec updates for the new sections ([aa8b26c](https://github.com/Saladikhanov/cutler_integration/commit/aa8b26c143f54ac2cec5a63358373910975b5475))
* add ukrainian and english routing with next-intl ([641e97d](https://github.com/Saladikhanov/cutler_integration/commit/641e97d4010ba707f281f3a3d121db07357774ef))
* check EasyWeek twice a day and track which barbers can be booked ([febd595](https://github.com/Saladikhanov/cutler_integration/commit/febd59538b107b666560c164e4f57516c4cefc7d))
* CUTLER website MVP ([b610b12](https://github.com/Saladikhanov/cutler_integration/commit/b610b12e2b04dd2d43a2f56e42112ae0f302221c))
* every barber gets a page, with placeholders for missing content ([ba7052a](https://github.com/Saladikhanov/cutler_integration/commit/ba7052a2850a7c20cd68048f9f9ae114256fc6c1))
* larger barber description, hide empty sections, drop the English filter ([c377a79](https://github.com/Saladikhanov/cutler_integration/commit/c377a79d31aa1d22b5ea1693d1433da5777fcc66))
* let visitors exit the booking window with Escape and the Back button ([5d4d8e3](https://github.com/Saladikhanov/cutler_integration/commit/5d4d8e3625fdcb9baab35fd539831f4e14187a11))
* rebuild the home page in the sign-up-close design ([55c3bf5](https://github.com/Saladikhanov/cutler_integration/commit/55c3bf56012760ee9c38a68ebe724200abfe46dd))
* remove opening hours from the header ([fc02665](https://github.com/Saladikhanov/cutler_integration/commit/fc026654cae65ff9335e133372acb21a01c82a59))
* replace the traced logo with a clean trace of the high-resolution source ([3e8be13](https://github.com/Saladikhanov/cutler_integration/commit/3e8be13c4ba5c31d373112a7d92c2bbb65cc93cc))
* rotate up to four home photos with a fade, managed in the Studio ([7a24a5c](https://github.com/Saladikhanov/cutler_integration/commit/7a24a5cec2ce45f87554e0035d7dde66526dffc2))
* show every barber, ranked by soonest free day, with a swipe row on phones ([5bf8358](https://github.com/Saladikhanov/cutler_integration/commit/5bf8358d1dfdeba031732930850be32d656d5a3d))
* switch to a monochrome palette and load the chosen fonts ([41d6514](https://github.com/Saladikhanov/cutler_integration/commit/41d65144985a9b6c59ad0dc1db2820201a10620d))
* use the official logo as a theme-aware vector ([0c42f45](https://github.com/Saladikhanov/cutler_integration/commit/0c42f45f710e3e2988ea675523092c5f745e44e8))
* write years of experience with the right word form in both languages ([efb93b8](https://github.com/Saladikhanov/cutler_integration/commit/efb93b898c06d39a9f5711fcc15616f3854f8ce4))


### Bug Fixes

* address the UI audits for the home page ([0822273](https://github.com/Saladikhanov/cutler_integration/commit/08222738f8fd2bb64fb622335d1a5abdab0b4a70))
* address the UI audits of the rebuilt home page ([a8f76b1](https://github.com/Saladikhanov/cutler_integration/commit/a8f76b1f2020a3787fcafecaad9e088a6c0815f9))
* keep the chosen theme when the language changes ([d64bc86](https://github.com/Saladikhanov/cutler_integration/commit/d64bc86ed9e55a43bd14d025e0683707f7f7220e))
* make the theme follow the device setting live ([74cce6e](https://github.com/Saladikhanov/cutler_integration/commit/74cce6e7be8a215d1a42ba69edebf55c26b585b6))
* stop the page jumping when the widget opens and match its corner radii ([74d5309](https://github.com/Saladikhanov/cutler_integration/commit/74d5309dc4a07e902dd5e467f9e523372eb0e8da))
