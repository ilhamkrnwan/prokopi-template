<?php
/**
 * Title: Tautan menu utama Pro Kopi
 * Slug: prokopi/ads-menu-links
 * Inserter: no
 *
 * @package Prokopi
 */

defined( 'ABSPATH' ) || exit;

$links = array(
	'beli-prokopi' => 'Beli Pro Kopi',
	'#cara-pakai'  => 'Cara Pakai',
	'#demo'        => 'Video Demo',
	'faq'          => 'FAQ',
	'reseller'     => 'Reseller',
);

foreach ( $links as $target => $label ) {
	$attrs = array( 'label' => $label );
	if ( str_starts_with( $target, '#' ) ) {
		$attrs += array( 'kind' => 'custom', 'type' => 'custom', 'url' => home_url( '/' . $target ) );
	} else {
		$page = get_page_by_path( $target );
		if ( ! $page || 'publish' !== $page->post_status ) {
			continue;
		}
		$attrs += array( 'kind' => 'post-type', 'type' => 'page', 'id' => $page->ID, 'url' => get_permalink( $page ) );
	}
	echo get_comment_delimited_block_content( 'core/navigation-link', $attrs, '' );
}
?>
<!-- wp:navigation-link {"label":"Tanya via WhatsApp","type":"custom","url":"https://wa.me/6287885590088?text=Halo%20Pro%20Kopi%2C%20saya%20ingin%20berkonsultasi%20tentang%20produk%20Pro%20Kopi.","kind":"custom","className":"pk-mobile-contact pk-wa-consult pk-wa-at-mobile-menu"} /-->
