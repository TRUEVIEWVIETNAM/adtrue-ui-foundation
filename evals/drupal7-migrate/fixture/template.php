<?php

/**
 * @file
 * The "demo" theme (Tabler). The screen edit form is built here for the eval.
 */

/**
 * Form builder: edit one screen.
 */
function demo_screen_edit_form($form, &$form_state) {
  $form['#attributes']['class'][] = 'card';
  $form['name'] = array(
    '#type' => 'textfield',
    '#title' => 'Tên màn hình',
    '#required' => TRUE,
    '#attributes' => array('class' => array('form-control')),
  );
  $form['region'] = array(
    '#type' => 'select',
    '#title' => 'Khu vực',
    '#options' => array('hn' => 'Hà Nội', 'hcm' => 'TP.HCM', 'dn' => 'Đà Nẵng'),
    '#default_value' => 'hn',
    '#attributes' => array('class' => array('form-select')),
  );
  $form['note'] = array(
    '#type' => 'textarea',
    '#title' => 'Ghi chú',
    '#description' => 'Hiện trên trang chi tiết.',
    '#attributes' => array('class' => array('form-control')),
  );
  $form['active'] = array(
    '#type' => 'checkbox',
    '#title' => 'Đang hoạt động',
    '#default_value' => 1,
  );
  $form['orientation'] = array(
    '#type' => 'radios',
    '#title' => 'Hướng màn hình',
    '#options' => array('landscape' => 'Ngang', 'portrait' => 'Dọc'),
    '#default_value' => 'landscape',
  );
  $form['submit'] = array(
    '#type' => 'submit',
    '#value' => 'Lưu',
    '#attributes' => array('class' => array('btn', 'btn-primary')),
  );
  return $form;
}
