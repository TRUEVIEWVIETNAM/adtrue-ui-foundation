# Recipe: CodeIgniter / Laravel (Blade)

## Install

Copy the dist folder to `public/adtrue-ui/`.

## Load

In the main layout (`resources/views/layouts/app.blade.php`):

```blade
<script src="{{ asset('adtrue-ui/adtrue-scheme.js') }}"></script> {{-- light / dark choice before the first paint, no defer --}}
<link rel="stylesheet" href="{{ asset('adtrue-ui/adtrue-reset.css') }}">
<link rel="stylesheet" href="{{ asset('adtrue-ui/adtrue.min.css') }}">
<script src="{{ asset('adtrue-ui/adtrue.js') }}" defer></script>
```

CodeIgniter: the same tags with `base_url('adtrue-ui/…')`.

## Page shell

```blade
<main class="at-shell__main" id="content">
  <div class="at-page-header">
    <div class="at-page-header__main"><h1 class="at-page-header__title">{{ $title }}</h1></div>
  </div>
  @yield('content')
</main>
```

The full shell (sidebar, topbar) is in `components/app-shell.md`; put it in the layout once.

## Forms

```blade
<div class="at-field">
  <label class="at-field__label" for="name">Tên playlist</label>
  <div class="at-field__control"><input class="at-input" id="name" name="name" value="{{ old('name') }}" @error('name') aria-invalid="true" aria-describedby="name-e" @enderror></div>
  @error('name')<p class="at-field__error" id="name-e">{{ $message }}</p>@enderror
</div>
```

## Behaviors / JavaScript

`adtrue.js` initialises on load. With Livewire or Turbo, call `AdtrueUI.init(el)` after content is swapped in and `AdtrueUI.destroy(el)` before it is removed.

## Check

```bash
node vendor/adtrue-ui-{{VERSION}}/bin/adtrue-ui.mjs check resources/views --format json
```

## Pitfalls

- Blade components may wrap markup; the AdTRUE classes must stay on the same elements as in `components/<name>.md`.
- Do not pull Bootstrap in through a UI preset; it conflicts on bare elements.
