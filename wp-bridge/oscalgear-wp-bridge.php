<?php
/**
 * Plugin Name: OSCAL GEAR — WordPress Bridge & Visual Editor
 * Description: Kết nối giao diện OSCAL GEAR với WordPress: đồng bộ site-config.json (chữ, ảnh, sản phẩm, mã giảm giá) và store-data.json (đơn hàng, tài khoản, CSKH, phân ca, chấm công, chat) trực tiếp trên host WordPress.
 * Version: 1.0.0
 * Author: OSCAL GEAR
 */

if (!defined('ABSPATH')) {
    exit;
}

function oscalgear_merge_by_key($existing, $incoming, $key_field) {
    $map = array();
    if (is_array($existing)) {
        foreach ($existing as $item) {
            if (is_array($item) && !empty($item[$key_field])) {
                $map[(string) $item[$key_field]] = $item;
            }
        }
    }
    if (is_array($incoming)) {
        foreach ($incoming as $item) {
            if (!is_array($item) || empty($item[$key_field])) {
                continue;
            }
            $k = (string) $item[$key_field];
            $map[$k] = isset($map[$k]) ? array_merge($map[$k], $item) : $item;
        }
    }
    return array_values($map);
}

function oscalgear_resolve_json_paths($filename) {
    $paths = array(ABSPATH . $filename);
    if (is_dir(ABSPATH . 'shop')) {
        $paths[] = ABSPATH . 'shop/' . $filename;
    }
    return $paths;
}

add_action('init', function () {
    $uri = isset($_SERVER['REQUEST_URI']) ? parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) : '';
    if (!$uri) {
        return;
    }

    if (preg_match('#/api/site-config/?$#', $uri)) {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store, max-age=0');

        $method = isset($_SERVER['REQUEST_METHOD']) ? strtoupper($_SERVER['REQUEST_METHOD']) : 'GET';
        if ($method === 'OPTIONS') {
            status_header(200);
            exit;
        }

        $paths = oscalgear_resolve_json_paths('site-config.json');
        if ($method === 'GET') {
            foreach ($paths as $p) {
                if (file_exists($p)) {
                    echo file_get_contents($p) ?: '{}';
                    exit;
                }
            }
            echo '{}';
            exit;
        }

        if ($method === 'POST') {
            $raw = file_get_contents('php://input');
            $decoded = json_decode($raw ?: '{}', true);
            if (!is_array($decoded)) {
                $decoded = array();
            }
            $encoded = wp_json_encode($decoded, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
            foreach ($paths as $p) {
                @file_put_contents($p, $encoded);
            }
            echo wp_json_encode(array('ok' => true, 'mode' => 'wordpress'));
            exit;
        }

        status_header(405);
        echo wp_json_encode(array('ok' => false, 'error' => 'Method not allowed'));
        exit;
    }

    if (preg_match('#/api/store-sync/?$#', $uri)) {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store, max-age=0');

        $method = isset($_SERVER['REQUEST_METHOD']) ? strtoupper($_SERVER['REQUEST_METHOD']) : 'GET';
        if ($method === 'OPTIONS') {
            status_header(200);
            exit;
        }

        $empty = array(
            'orders' => array(),
            'users' => array(),
            'consults' => array(),
            'feedbacks' => array(),
            'shifts' => array(),
            'attendance' => array(),
            'bonusHours' => new stdClass(),
            'teamChat' => array(),
        );
        $paths = oscalgear_resolve_json_paths('store-data.json');

        $current = $empty;
        foreach ($paths as $p) {
            if (file_exists($p)) {
                $parsed = json_decode(file_get_contents($p) ?: '{}', true);
                if (is_array($parsed)) {
                    $current = array_merge($empty, $parsed);
                    break;
                }
            }
        }

        if ($method === 'GET') {
            echo wp_json_encode($current, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            exit;
        }

        if ($method === 'POST') {
            $raw = file_get_contents('php://input');
            $body = json_decode($raw ?: '{}', true);
            if (!is_array($body)) {
                $body = array();
            }

            $mode = isset($body['mode']) ? $body['mode'] : 'merge';
            if ($mode === 'replace') {
                $next = array(
                    'updatedAt' => gmdate('c'),
                    'orders' => isset($body['orders']) && is_array($body['orders']) ? $body['orders'] : array(),
                    'users' => isset($body['users']) && is_array($body['users']) ? $body['users'] : array(),
                    'consults' => isset($body['consults']) && is_array($body['consults']) ? $body['consults'] : array(),
                    'feedbacks' => isset($body['feedbacks']) && is_array($body['feedbacks']) ? $body['feedbacks'] : array(),
                    'shifts' => isset($body['shifts']) && is_array($body['shifts']) ? $body['shifts'] : array(),
                    'attendance' => isset($body['attendance']) && is_array($body['attendance']) ? $body['attendance'] : array(),
                    'bonusHours' => isset($body['bonusHours']) && is_array($body['bonusHours']) ? $body['bonusHours'] : array(),
                    'teamChat' => isset($body['teamChat']) && is_array($body['teamChat']) ? array_slice($body['teamChat'], -100) : array(),
                );
            } else {
                $existingBonus = is_array($current['bonusHours']) ? $current['bonusHours'] : array();
                $incomingBonus = isset($body['bonusHours']) && is_array($body['bonusHours']) ? $body['bonusHours'] : array();
                $mergedChat = oscalgear_merge_by_key($current['teamChat'], isset($body['teamChat']) ? $body['teamChat'] : array(), 'id');
                $next = array(
                    'updatedAt' => gmdate('c'),
                    'orders' => oscalgear_merge_by_key($current['orders'], isset($body['orders']) ? $body['orders'] : array(), 'orderCode'),
                    'users' => oscalgear_merge_by_key($current['users'], isset($body['users']) ? $body['users'] : array(), 'username'),
                    'consults' => oscalgear_merge_by_key($current['consults'], isset($body['consults']) ? $body['consults'] : array(), 'code'),
                    'feedbacks' => oscalgear_merge_by_key($current['feedbacks'], isset($body['feedbacks']) ? $body['feedbacks'] : array(), 'code'),
                    'shifts' => oscalgear_merge_by_key($current['shifts'], isset($body['shifts']) ? $body['shifts'] : array(), 'id'),
                    'attendance' => oscalgear_merge_by_key($current['attendance'], isset($body['attendance']) ? $body['attendance'] : array(), 'id'),
                    'bonusHours' => array_merge($existingBonus, $incomingBonus),
                    'teamChat' => array_slice($mergedChat, -100),
                );
            }

            $encoded = wp_json_encode($next, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
            foreach ($paths as $p) {
                @file_put_contents($p, $encoded);
            }
            echo wp_json_encode(array('ok' => true, 'data' => $next), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            exit;
        }

        status_header(405);
        echo wp_json_encode(array('ok' => false, 'error' => 'Method not allowed'));
        exit;
    }
});

add_action('template_redirect', function () {
    if (is_admin() || (!is_front_page() && !is_home())) {
        return;
    }

    $html_file = ABSPATH . 'index.html';
    if (!file_exists($html_file) && file_exists(ABSPATH . 'shop/index.html')) {
        $html_file = ABSPATH . 'shop/index.html';
    }
    if (!file_exists($html_file)) {
        return;
    }

    $html = file_get_contents($html_file);
    if (!$html) {
        return;
    }

    ob_start();
    wp_head();
    $wp_head_out = ob_get_clean();

    $mwai_extra = '';
    if (shortcode_exists('mwai_chatbot')) {
        $mwai_extra = do_shortcode('[mwai_chatbot id="default"]');
    }

    ob_start();
    wp_footer();
    $wp_footer_out = ob_get_clean();

    if ($mwai_extra && stripos($wp_footer_out, 'mwai-chat') === false) {
        $wp_footer_out = $mwai_extra . "\n" . $wp_footer_out;
    }

    if (strpos($html_file, '/shop/index.html') !== false && stripos($html, '<base ') === false) {
        $base_tag = '<base href="' . esc_url(home_url('/shop/')) . '">' . "\n";
        $wp_head_out = $base_tag . $wp_head_out;
    }

    $html = preg_replace('/<\/head>/i', $wp_head_out . "\n</head>", $html, 1);
    $html = preg_replace('/<\/body>/i', $wp_footer_out . "\n</body>", $html, 1);

    status_header(200);
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store, max-age=0');
    header('X-Oscal-Bridge: wp-active');
    echo $html;
    exit;
}, 99);

add_action('admin_menu', function () {
    add_menu_page(
        'OSCAL GEAR Quản trị',
        'OSCAL Quản trị',
        'manage_options',
        'oscalgear-wp-bridge',
        'oscalgear_render_wp_admin_page',
        'dashicons-store',
        3
    );
});

function oscalgear_render_wp_admin_page() {
    $homeUrl = esc_url(home_url('/'));
    $baseUrl = esc_url(trailingslashit(home_url('/')));
    $ver = '20261225';
    ?>
    <link rel="stylesheet" href="<?php echo $baseUrl; ?>css/styles.css?v=<?php echo $ver; ?>">
    <style>
      #wpcontent { padding-left: 0 !important; }
      .oscal-wp-wrap {
        padding: 18px 22px 60px;
        background: #fff7fa;
        min-height: calc(100vh - 32px);
        font-family: 'Be Vietnam Pro', system-ui, -apple-system, sans-serif;
      }
      .oscal-wp-wrap * { box-sizing: border-box; }
      .oscal-wp-topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
        background: #fff;
        border: 1px solid #f4a8c0;
        border-radius: 14px;
        padding: 14px 18px;
        margin-bottom: 16px;
        box-shadow: 0 6px 20px rgba(219, 39, 119, 0.06);
      }
      .oscal-wp-wrap .checkout-modal,
      .oscal-wp-wrap .drawer-backdrop {
        z-index: 100050 !important;
      }
      .oscal-wp-wrap #toast.toast {
        z-index: 100100 !important;
      }
    </style>
    <div class="oscal-wp-wrap admin-page-body">
      <div class="oscal-wp-topbar">
        <div>
          <h1 style="margin:0;font-size:1.35rem;font-weight:800;color:#29151e;">Bảng điều khiển Quản trị OSCAL GEAR (WordPress)</h1>
          <p style="margin:4px 0 0;color:#58434c;font-size:0.84rem;">Quản lý doanh thu, sản phẩm, mã giảm giá, New Drop, đơn hàng, CSKH, nhân sự &amp; đồng bộ trực tiếp trên WordPress.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-primary" style="padding:8px 14px;font-size:0.84rem;" onclick="sessionStorage.setItem('oscal_gear_visual_edit_v1','1');window.open('<?php echo $homeUrl; ?>','_blank');">
            &#9998; Sửa nội dung &amp; hình ảnh Web
          </button>
          <a href="<?php echo $homeUrl; ?>" target="_blank" class="btn btn-secondary" style="padding:8px 14px;font-size:0.84rem;">
            &larr; Xem cửa hàng
          </a>
        </div>
      </div>

      <div style="display:flex;justify-content:flex-end;margin-bottom:12px;">
        <div id="admin-top-actions" class="admin-studio-dock" hidden></div>
      </div>

      <div id="admin-page-root" class="admin-page-card"></div>
      <div id="toast" class="toast" role="status" aria-live="polite"></div>
    </div>

    <script>
      window.__OSCAL_WP_ADMIN__ = true;
      window.__OSCAL_SITE_PREFIX__ = '<?php echo esc_js($baseUrl); ?>';
      window.__OSCAL_MEDIA_PREFIX__ = '<?php echo esc_js($baseUrl); ?>';
    </script>
    <script src="<?php echo $baseUrl; ?>js/store.js?v=<?php echo $ver; ?>" defer></script>
    <script src="<?php echo $baseUrl; ?>js/app.js?v=<?php echo $ver; ?>" defer></script>
    <?php
}
