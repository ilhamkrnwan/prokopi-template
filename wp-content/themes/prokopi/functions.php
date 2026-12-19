<?php
/**
 * Shared frontend and Block Editor styles for Prokopi.
 *
 * @package Prokopi
 */

require_once get_theme_file_path( 'inc/espresso.php' );
require_once get_theme_file_path( 'inc/ads.php' );

add_action( 'after_setup_theme', 'prokopi_editor_setup' );
function prokopi_editor_setup() {
	add_editor_style( prokopi_espresso_active() ? array( 'assets/espresso.css', 'assets/wordpress.css', 'assets/navigation.css', 'assets/ads.css', 'assets/guide.css', 'assets/reseller.css', 'assets/editor.css' ) : 'style.css' );
}

add_action( 'init', 'prokopi_register_navigation_patterns' );
function prokopi_register_navigation_patterns() {
	$menus = array(
		'header-navigation' => array(
			'label' => __( 'Menu utama', 'prokopi' ),
			'class' => 'prokopi-nav',
			'pages' => array( 'home' => __( 'Beranda', 'prokopi' ), 'beli-prokopi' => __( 'Beli Pro Kopi', 'prokopi' ), 'reseller' => __( 'Reseller', 'prokopi' ), 'faq' => __( 'FAQ', 'prokopi' ), 'about-us' => __( 'Tentang Kami', 'prokopi' ), 'contact-us' => __( 'Kontak', 'prokopi' ) ),
		),
		'footer-menu' => array(
			'label' => __( 'Menu footer', 'prokopi' ),
			'class' => 'prokopi-footer-nav',
			'pages' => array( 'home' => __( 'Beranda', 'prokopi' ), 'about-us' => __( 'Tentang Kami', 'prokopi' ), 'contact-us' => __( 'Kontak', 'prokopi' ) ),
		),
		'footer-links' => array(
			'label' => __( 'Belanja dan informasi', 'prokopi' ),
			'class' => 'prokopi-footer-nav',
			'pages' => array( 'beli-prokopi' => __( 'Beli Pro Kopi', 'prokopi' ), 'reseller' => __( 'Reseller', 'prokopi' ), 'faq' => __( 'FAQ', 'prokopi' ), 'syarat-ketentuan' => __( 'Syarat & Ketentuan', 'prokopi' ), 'kebijakan-privasi' => __( 'Kebijakan Privasi', 'prokopi' ) ),
		),
	);

	foreach ( $menus as $name => $menu ) {
		$entries = array();
		foreach ( $menu['pages'] as $slug => $label ) {
			if ( 'home' === $slug ) {
				$entries[] = get_comment_delimited_block_content( 'core/home-link', array( 'label' => $label ), '' );
				continue;
			}

			$page = get_page_by_path( $slug, OBJECT, 'page' );
			if ( ! $page || 'publish' !== $page->post_status ) {
				continue;
			}

			$entries[] = get_comment_delimited_block_content(
				'core/navigation-link',
				array( 'label' => $label, 'url' => get_permalink( $page ), 'kind' => 'post-type', 'type' => 'page', 'id' => $page->ID ),
				''
			);
		}

		$is_header = 'header-navigation' === $name;
		$attributes = array(
			'className' => $menu['class'],
			'ariaLabel' => $menu['label'],
			'overlayMenu' => $is_header ? 'mobile' : 'never',
			'layout' => array( 'type' => 'flex', 'orientation' => $is_header ? 'horizontal' : 'vertical' ),
		);
		register_block_pattern(
			'prokopi/' . $name,
			array( 'title' => $menu['label'], 'inserter' => false, 'content' => get_comment_delimited_block_content( 'core/navigation', $attributes, implode( "\n", $entries ) ) )
		);
	}
}

add_action( 'init', 'prokopi_register_error_pattern' );
function prokopi_register_error_pattern() {
	$page = get_page_by_path( '404-2', OBJECT, 'page' );
	$content = $page && 'publish' === $page->post_status ? $page->post_content : '';
	if ( '' === trim( $content ) ) {
		$content = '<!-- wp:heading {"level":1} --><h1 class="wp-block-heading">Halaman tidak ditemukan</h1><!-- /wp:heading -->'
			. '<!-- wp:paragraph --><p><a href="' . esc_url( home_url( '/' ) ) . '">Kembali ke beranda</a></p><!-- /wp:paragraph -->';
	}
	register_block_pattern( 'prokopi/not-found', array( 'title' => __( 'Halaman tidak ditemukan', 'prokopi' ), 'inserter' => false, 'content' => $content ) );
}

add_action( 'wp_enqueue_scripts', 'prokopi_enqueue_assets' );
function prokopi_enqueue_assets() {
	if ( prokopi_espresso_active() ) {
		prokopi_espresso_assets();
		return;
	}
	$version = wp_get_theme()->get( 'Version' );
	wp_enqueue_style( 'prokopi', get_stylesheet_uri(), array(), $version );
	wp_enqueue_script( 'prokopi-embeds', get_theme_file_uri( 'assets/embeds.js' ), array(), $version, array( 'strategy' => 'defer', 'in_footer' => true ) );
}
