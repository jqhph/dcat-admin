<?php

namespace Tests\Browser\Cases;

use Laravel\Dusk\Browser;
use Tests\TestCase;

/**
 * 侧边栏菜单自动定位测试.
 *
 * @group sidebar
 */
class SidebarTest extends TestCase
{
    public function testScrollsToActiveMenuWhenItIsOutsideTheSidebarViewport()
    {
        $this->browse(function (Browser $browser) {
            $browser->resize(1280, 240)
                ->visit(admin_base_path('auth/menu'))
                ->pause(500);

            $state = $this->sidebarState($browser);

            $this->assertGreaterThan($state['clientHeight'], $state['scrollHeight']);
            $this->assertGreaterThan(0, $state['scrollTop']);
            $this->assertTrue($state['activeVisible']);
        });
    }

    public function testDoesNotScrollWhenActiveMenuIsAlreadyVisible()
    {
        $this->browse(function (Browser $browser) {
            $browser->resize(1280, 800)
                ->visit(admin_base_path('auth/menu'))
                ->pause(500);

            $state = $this->sidebarState($browser);

            $this->assertSame(0, $state['scrollTop']);
            $this->assertTrue($state['activeVisible']);
        });
    }

    protected function sidebarState(Browser $browser)
    {
        $script = <<<'JS'
var sidebar = document.querySelector('.main-sidebar .sidebar');
var active = sidebar.querySelector('.nav-sidebar .nav-link.active');
var sidebarRect = sidebar.getBoundingClientRect();
var activeRect = active.getBoundingClientRect();

return JSON.stringify({
    scrollTop: sidebar.scrollTop,
    clientHeight: sidebar.clientHeight,
    scrollHeight: sidebar.scrollHeight,
    activeVisible: activeRect.top >= sidebarRect.top && activeRect.bottom <= sidebarRect.bottom
});
JS;

        return json_decode($browser->script($script)[0], true);
    }
}
