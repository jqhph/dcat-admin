
export default class Menu {
    constructor(Dcat) {
        this.init();
        this.initHorizontal();
    }

    // 菜单点击选中效果
    init() {
        if (! $('.main-sidebar .sidebar').length) {
            return;
        }

        // 滚动条优化
        new PerfectScrollbar('.main-sidebar .sidebar');

        // 自动滚动到当前激活菜单
        this.scrollToActive();
        $(window).on('load', () => this.scrollToActive());
        $(document).on('pjax:end', () => this.scrollToActive());

        let $content = $('.main-menu-content'),
            $items = $content.find('li'),
            $hasSubItems = $content.find('li.has-treeview');

        $items.find('a').click(function () {
            let href = $(this).attr('href');
            if (! href || href === '#') {
                return;
            }

            $items.find('.nav-link').removeClass('active');
            // $hasSubItems.removeClass('menu-open');

            $(this).addClass('active')
        });

        // 启用sidebar_collapsed模式后点击菜单自动缩进
        $('.sidebar-collapse .main-sidebar .nav-item .nav-link[href]').on('click', function () {
            var href = $(this).attr('href');

            if (href !== '#' && href !== 'javascript:void(0)') {
                $('.sidebar-collapse .main-sidebar').removeClass('sidebar-focused');
            }
        });
    }

    // 自动定位到当前激活菜单及其展开的一级菜单
    scrollToActive() {
        let $sidebar = $('.main-sidebar .sidebar'),
            $active = $sidebar.find('.nav-sidebar .nav-link.active').last();

        if (! $active.length) {
            return;
        }

        let sidebar = $sidebar[0],
            active = $active[0],
            $branch = $active.closest('.nav-sidebar > .nav-item'),
            anchor = $branch.length ? $branch.children('.nav-link')[0] : active;

        let scroll = function () {
            if (! sidebar.clientHeight) {
                return;
            }

            let sidebarRect = sidebar.getBoundingClientRect(),
                anchorRect = anchor.getBoundingClientRect(),
                padding = 8,
                viewTop = sidebarRect.top + padding,
                viewBottom = sidebarRect.bottom - padding;

            // 折叠状态下子菜单不可见，以一级菜单为准
            let target = active.getClientRects().length ? active : anchor,
                targetRect = target.getBoundingClientRect();

            // 当前菜单及其展开的一级菜单都已可见时不滚动
            if (anchorRect.top >= viewTop && targetRect.bottom <= viewBottom) {
                return;
            }

            let anchorTop = anchorRect.top - sidebarRect.top + sidebar.scrollTop,
                targetTop = targetRect.top - sidebarRect.top + sidebar.scrollTop,
                maxScroll = Math.max(0, sidebar.scrollHeight - sidebar.clientHeight),
                top = anchorTop - padding;

            // 展开的分支超出可视高度时，优先保证当前激活菜单可见
            if (targetTop - top + target.offsetHeight > sidebar.clientHeight - padding * 2) {
                top = targetTop - (sidebar.clientHeight - target.offsetHeight) / 2;
            }

            sidebar.scrollTop = Math.max(0, Math.min(top, maxScroll));
        };

        scroll();
        if (window.requestAnimationFrame) {
            window.requestAnimationFrame(scroll);
        }
        setTimeout(scroll, 200);
    }

    initHorizontal() {
        let selectors = {
            item: '.horizontal-menu .main-menu-content li.nav-item',
            link: '.horizontal-menu .main-menu-content li.nav-item .nav-link',
        };

        $(selectors.item).on('mouseover', function () {
            $(this).addClass('open')
        }).on('mouseout', function () {
            $(this).removeClass('open')
        });

        $(selectors.link).on('click', function () {
            let $this = $(this);

            $(selectors.link).removeClass('active');

            $this.addClass('active');

            $this.parents('.dropdown').find('.nav-link').eq(0).addClass('active');
            $this.parents('.dropdown-submenu').find('.nav-link').eq(0).addClass('active')
        });

        // 自动计算高度
        let $horizontalMenu = $('.horizontal-menu .main-horizontal-sidebar'),
            defaultHorizontalMenuHeight = 0,
            horizontalMenuTop = 0;

        // 重新计算高度
        let resize = function () {
            if (! $('.horizontal-menu').length) {
                return;
            }

            if (! defaultHorizontalMenuHeight) {
                defaultHorizontalMenuHeight = $horizontalMenu.height()
            }

            if (! horizontalMenuTop) {
                horizontalMenuTop = $horizontalMenu.offset().top + 15;
            }

            let height = $horizontalMenu.height(),
                diff = height - defaultHorizontalMenuHeight,
                $wrapper = $('.horizontal-menu.navbar-fixed-top .content-wrapper');

            if (height <= defaultHorizontalMenuHeight) {
                return $wrapper.css({'padding-top': horizontalMenuTop + 'px'});
            }

            $wrapper.css({'padding-top': (horizontalMenuTop + diff) + 'px'});
        };
        window.onresize = resize;

        resize();
    }
}
