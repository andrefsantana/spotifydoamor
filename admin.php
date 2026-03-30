<?php
session_start();

$dataFile = 'data.json';
$message = '';
$messageType = ''; // sucesso ou erro
$passwordHash = '$2a$12$LqY6zGMTjYertjludifFX.xEoDWaLtFYEmefOWl8hq8IWQZAnegMK';
// $passwordHash = '$2a$12$.iwgVDClW4zC5gCPPAKoZOqeb56mKzeAFfs6IzZq6Ln8iDILMQdYS'; //senha bcrypt: nosadmin123

// Verificação de login
if (isset($_POST['login_password'])) {
    if (password_verify($_POST['login_password'], $passwordHash)) {
        $_SESSION['admin_logged_in'] = true;
    } else {
        $message = "Senha incorreta!";
        $messageType = "error";
    }
}

// Garante que o usuário está logado
$isLoggedIn = isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;

if (isset($_GET['logout'])) {
    session_destroy();
    header("Location: admin.php");
    exit;
}

// Cria o data.json se ele não existir
if (!file_exists($dataFile)) {
    $defaultData = [
        "music_title" => "Escondendo o Ouro",
        "music_artist" => "Zé Neto & Cristiano",
        "music_file" => "assets/music/musica.mp3",
        "couple_he" => "Ele",
        "couple_she" => "Ela",
        "start_date" => "2025-08-09",
        "special_message" => "Existe uma teoria do fio invisível...",
        "album_image" => "assets/img/thumb.jpg",
        "about_bg" => "assets/img/date.jpg",
        "intro_sender" => "Ele",
        "romantic_phrase" => "Frase romântica ❤️",
        "spin_options" => ["Seu olhar", "Nossa conexão", "Seu sorriso", "Seu carinho", "Seu cuidado", "Seu cheiro"],
        "album_data" => [
            "title" => "Saudades de momentos 😔",
            "description" => "Texto padrão...",
            "images" => []
        ],
        "sky_image" => "assets/img/skyview.png",
        "sky_quote" => "O céu quando nossos mundos se colidiram ❤️",
        "sky_location" => "GOIANÉSIA, GO, BRASIL",
        "sky_date" => "2025-08-09",
        "sky_time" => "22:00",
        "sky_latitude" => "-15.32787ºS",
        "sky_longitude" => "-49.1184ºW",
        "bgcolor" => "#921632",
        "bgcolor2" => "#0a0a0a",
        "popcolor" => "#e71d4f"
    ];
    file_put_contents($dataFile, json_encode($defaultData, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

$data = json_decode(file_get_contents($dataFile), true);

if ($isLoggedIn && $_SERVER['REQUEST_METHOD'] === 'POST' && !isset($_POST['login_password'])) {
    // Atualiza os campos de texto
    $data['couple_he'] = $_POST['couple_he'] ?? $data['couple_he'];
    $data['couple_she'] = $_POST['couple_she'] ?? $data['couple_she'];
    $data['start_date'] = $_POST['start_date'] ?? $data['start_date'];
    $data['music_title'] = $_POST['music_title'] ?? $data['music_title'];
    $data['music_artist'] = $_POST['music_artist'] ?? $data['music_artist'];
    $data['special_message'] = $_POST['special_message'] ?? $data['special_message'];
    $data['intro_sender'] = $_POST['intro_sender'] ?? $data['intro_sender'];
    $data['romantic_phrase'] = $_POST['romantic_phrase'] ?? $data['romantic_phrase'] ?? "Frase romântica ❤️";
    $data['sky_quote'] = $_POST['sky_quote'] ?? $data['sky_quote'] ?? "";
    $data['sky_location'] = $_POST['sky_location'] ?? $data['sky_location'] ?? "";
    $data['sky_date'] = $_POST['sky_date'] ?? $data['sky_date'] ?? "";
    $data['sky_time'] = $_POST['sky_time'] ?? $data['sky_time'] ?? "";
    $data['sky_latitude'] = $_POST['sky_latitude'] ?? $data['sky_latitude'] ?? "";
    $data['sky_longitude'] = $_POST['sky_longitude'] ?? $data['sky_longitude'] ?? "";
    $data['bgcolor'] = $_POST['bgcolor'] ?? $data['bgcolor'] ?? "#921632";
    $data['bgcolor2'] = $_POST['bgcolor2'] ?? $data['bgcolor2'] ?? "#0a0a0a";
    $data['popcolor'] = $_POST['popcolor'] ?? $data['popcolor'] ?? "#e71d4f";

    // Função auxiliar para converter e salvar imagem em WebP
    function saveImageAsWebP($sourcePath, $targetPath, $quality = 80)
    {
        if (!function_exists('imagecreatefromjpeg') || !function_exists('imagewebp')) {
            return false;
        }

        $info = @getimagesize($sourcePath);
        if ($info === false)
            return false;

        $mime = $info['mime'];
        $img = false;
        switch ($mime) {
            case 'image/jpeg':
                $img = @imagecreatefromjpeg($sourcePath);
                break;
            case 'image/png':
                $img = @imagecreatefrompng($sourcePath);
                if ($img) {
                    imagepalettetotruecolor($img);
                    imagealphablending($img, true);
                    imagesavealpha($img, true);
                }
                break;
            case 'image/gif':
                $img = @imagecreatefromgif($sourcePath);
                if ($img) {
                    imagepalettetotruecolor($img);
                }
                break;
            case 'image/webp':
                return move_uploaded_file($sourcePath, $targetPath);
        }

        if ($img !== false) {
            $success = @imagewebp($img, $targetPath, $quality);
            imagedestroy($img);
            return $success;
        }
        return false;
    }

    // Função auxiliar para gerenciar uploads de arquivos
    function handleUpload($fileKey, $targetDir, &$data, $defaultFile)
    {
        if (isset($_FILES[$fileKey]) && $_FILES[$fileKey]['error'] === UPLOAD_ERR_OK) {
            if (!is_dir($targetDir)) {
                mkdir($targetDir, 0777, true);
            }
            $sourcePath = $_FILES[$fileKey]['tmp_name'];
            $newFileName = $fileKey . '_' . time() . '.webp';
            $targetFile = $targetDir . $newFileName;

            if (saveImageAsWebP($sourcePath, $targetFile)) {
                $data[$fileKey] = $targetFile;
                return true;
            } else {
                // Fallback caso não seja imagem suportada ou GD falhe
                $fileExtension = pathinfo($_FILES[$fileKey]['name'], PATHINFO_EXTENSION);
                $fallbackTarget = $targetDir . $fileKey . '_' . time() . '.' . $fileExtension;
                if (move_uploaded_file($sourcePath, $fallbackTarget)) {
                    $data[$fileKey] = $fallbackTarget;
                    return true;
                }
            }
        }
        return false;
    }

    $uploadMessage = "";

    // Upload de música
    // Início da lógica de upload de música refatorada para usar a função auxiliar ou mantida similar mas consistente
    if (isset($_FILES['music_file']) && $_FILES['music_file']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = 'assets/music/';
        if (!is_dir($uploadDir))
            mkdir($uploadDir, 0777, true);
        $fileExtension = pathinfo($_FILES['music_file']['name'], PATHINFO_EXTENSION);
        $newFileName = 'musica_' . time() . '.' . $fileExtension;
        $targetFile = $uploadDir . $newFileName;
        if (move_uploaded_file($_FILES['music_file']['tmp_name'], $targetFile)) {
            $data['music_file'] = $targetFile;
        } else {
            $uploadMessage .= "Erro ao fazer upload da música. ";
        }
    }

    // Uploads de imagens
    $imgDir = 'assets/img/';
    handleUpload('album_image', $imgDir, $data, 'assets/img/thumb.jpg');
    handleUpload('about_bg', $imgDir, $data, '');
    handleUpload('sky_image', $imgDir, $data, 'assets/img/skyview.png');

    // Opções da roleta
    if (isset($_POST['spin_options'])) {
        $data['spin_options'] = array_filter($_POST['spin_options'], function ($value) {
            return !empty(trim($value));
        });
        // Reindexa o array
        $data['spin_options'] = array_values($data['spin_options']);
    }

    // Atualiza metadados de imagens existentes ou exclusões
    if (isset($_POST['album_images'])) {
        $files = $data['album_data']['images']; // Array existente
        $newFilesList = [];

        if (isset($_POST['album_images']['src'])) {
            foreach ($_POST['album_images']['src'] as $idx => $src) {
                // Verifica se foi marcado para exclusão
                if (isset($_POST['album_images']['delete'][$idx]) && $_POST['album_images']['delete'][$idx] == '1') {
                    // Pula (deleta)
                    continue;
                }

                $title = $_POST['album_images']['title'][$idx] ?? '';
                $desc = $_POST['album_images']['description'][$idx] ?? '';

                $newFilesList[] = [
                    "src" => $src,
                    "title" => $title,
                    "description" => $desc
                ];
            }
        }
        $data['album_data']['images'] = $newFilesList;
    }

    // Gerencia NOVOS uploads da galeria com metadados
    if (isset($_FILES['new_gallery_files'])) {
        $galleryDir = 'assets/img/';
        if (!is_dir($galleryDir))
            mkdir($galleryDir, 0777, true);

        $total = count($_FILES['new_gallery_files']['name']);
        for ($i = 0; $i < $total; $i++) {
            if ($_FILES['new_gallery_files']['error'][$i] === UPLOAD_ERR_OK) {
                $sourceTmp = $_FILES['new_gallery_files']['tmp_name'][$i];
                $newName = 'gallery_' . uniqid() . '.webp';
                $targetPath = $galleryDir . $newName;

                $uploadSuccess = false;
                if (saveImageAsWebP($sourceTmp, $targetPath)) {
                    $uploadSuccess = true;
                } else {
                    $ext = pathinfo($_FILES['new_gallery_files']['name'][$i], PATHINFO_EXTENSION);
                    $fallbackPath = $galleryDir . 'gallery_' . uniqid() . '.' . $ext;
                    if (move_uploaded_file($sourceTmp, $fallbackPath)) {
                        $targetPath = $fallbackPath;
                        $uploadSuccess = true;
                    }
                }

                if ($uploadSuccess) {
                    // Obtém título e descrição correspondentes
                    $newTitle = $_POST['new_gallery_titles'][$i] ?? '';
                    $newDesc = $_POST['new_gallery_descs'][$i] ?? '';

                    // Adiciona nova imagem como objeto
                    $data['album_data']['images'][] = [
                        "src" => $targetPath,
                        "title" => $newTitle,
                        "description" => $newDesc
                    ];
                }
            }
        }
    }

    // Salva os dados
    if (file_put_contents($dataFile, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE))) {
        $message = "Dados atualizados com sucesso!";
        $messageType = 'success';

        // Função para alterar ligeiramente a cor e enganar o contraste do Android Chrome PWA
        function offsetColor($hexColor)
        {
            $hexCode = ltrim($hexColor, '#');
            if (strlen($hexCode) == 3) {
                $hexCode = $hexCode[0] . $hexCode[0] . $hexCode[1] . $hexCode[1] . $hexCode[2] . $hexCode[2];
            }
            if (strlen($hexCode) != 6)
                return $hexColor;

            $r = hexdec(substr($hexCode, 0, 2));
            $g = hexdec(substr($hexCode, 2, 2));
            $b = hexdec(substr($hexCode, 4, 2));

            // Adiciona ou subtrai 1 unidade de RGB para ficar imperceptível
            $b = ($b < 255) ? $b + 1 : $b - 1;

            return sprintf("#%02x%02x%02x", $r, $g, $b);
        }

        $offsetThemeColor = offsetColor($data['bgcolor']);

        // Atualizar o manifest.json para manter o PWA em sincronia com a nova cor
        $manifestFile = 'manifest.json';
        if (file_exists($manifestFile)) {
            $manifestData = json_decode(file_get_contents($manifestFile), true);
            if ($manifestData !== null) {
                $manifestData['background_color'] = $data['bgcolor'];
                $manifestData['theme_color'] = $offsetThemeColor;
                file_put_contents($manifestFile, json_encode($manifestData, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
            }
        }

        // Atualizar meta tag no nossoapp.html para remover o 'flash' vermelho no carregamento inicial
        $nosHtmlFile = 'nossoapp.html';
        if (file_exists($nosHtmlFile)) {
            $nosHtmlContent = file_get_contents($nosHtmlFile);
            $nosHtmlContent = preg_replace('/<meta name="theme-color" content=".*?"(.*?)>/', '<meta name="theme-color" content="' . $offsetThemeColor . '"$1>', $nosHtmlContent);
            file_put_contents($nosHtmlFile, $nosHtmlContent);
        }

        // Atualizar --bgcolor no style.css para remover o flash vermelho
        $styleCssFile = 'assets/css/style.css';
        if (file_exists($styleCssFile)) {
            $styleCssContent = file_get_contents($styleCssFile);
            $styleCssContent = preg_replace('/--bgcolor:\s*#[a-fA-F0-9]{3,6};/', '--bgcolor: ' . $data['bgcolor'] . ';', $styleCssContent);
            $styleCssContent = preg_replace('/--bgcolor2:\s*#[a-fA-F0-9]{3,6};/', '--bgcolor2: ' . $data['bgcolor2'] . ';', $styleCssContent);
            $styleCssContent = preg_replace('/--popcolor:\s*#[a-fA-F0-9]{3,6};/', '--popcolor: ' . $data['popcolor'] . ';', $styleCssContent);
            file_put_contents($styleCssFile, $styleCssContent);
        }

    } else {
        $message = "Erro ao salvar os dados.";
        $messageType = 'error';
    }
}
?>
<!DOCTYPE html>
<html lang="pt-br">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Painel Administrativo - Nosso App</title>
    <link rel="shortcut icon" type="image/x-icon" href="assets/img/logo.png">
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="assets/css/admin.css??v=1.0.0">
</head>

<body>

    <div class="container <?php echo !$isLoggedIn ? 'login-container' : ''; ?>">

        <?php if (!$isLoggedIn): ?>
            <h1>Nosso App Admin</h1>
            <p style="color: var(--text-muted); margin-bottom: 30px;">Acesso restrito ao painel de configurações.</p>

            <?php if ($message): ?>
                <div class="alert alert-<?php echo $messageType; ?>">
                    <?php echo $message; ?>
                </div>
            <?php endif; ?>

            <form method="POST">
                <div class="form-group">
                    <input type="password" name="login_password" placeholder="Senha Mestra" required autofocus>
                </div>
                <button type="submit" class="btn">Entrar</button>
            </form>
        <?php else: ?>

            <div class="header-top">
                <h1 style="margin: 0; font-size: 2rem;">Configurações</h1>
                <a href="?logout=1" class="logout-btn">Sair</a>
            </div>

            <?php if ($message): ?>
                <div class="alert alert-<?php echo $messageType; ?>">
                    <?php echo $message; ?>
                </div>
            <?php endif; ?>


            <form method="POST" enctype="multipart/form-data">
                <div class="dashboard-grid">

                    <!-- Sobre o Casal -->
                    <div class="section">
                        <div class="section-title">❤️ Sobre o Casal</div>
                        <div class="row">
                            <div class="col">
                                <div class="form-group">
                                    <label for="couple_he">Nome Dele</label>
                                    <input type="text" id="couple_he" name="couple_he"
                                        value="<?php echo htmlspecialchars($data['couple_he']); ?>" required>
                                </div>
                            </div>
                            <div class="col">
                                <div class="form-group">
                                    <label for="couple_she">Nome Dela</label>
                                    <input type="text" id="couple_she" name="couple_she"
                                        value="<?php echo htmlspecialchars($data['couple_she']); ?>" required>
                                </div>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="intro_sender">Quem preparou? (Aparece na página inicial)</label>
                            <input type="text" id="intro_sender" name="intro_sender"
                                value="<?php echo htmlspecialchars($data['intro_sender'] ?? 'Ele'); ?>"
                                placeholder="Ex: Ele, Ela, Nosso App">
                        </div>
                        <div class="form-group">
                            <label for="romantic_phrase">Frase Romântica (Aparece no início da página Nosso App)</label>
                            <input type="text" id="romantic_phrase" name="romantic_phrase"
                                value="<?php echo htmlspecialchars($data['romantic_phrase'] ?? 'Frase romântica ❤️'); ?>">
                        </div>
                        <div class="form-group">
                            <label for="start_date">Data de Início do Namoro</label>
                            <input type="date" id="start_date" name="start_date"
                                value="<?php echo htmlspecialchars($data['start_date']); ?>" required>
                        </div>
                    </div>

                    <!-- Cores do Site -->
                    <div class="section">
                        <div class="section-title">🎨 Cores do Site</div>
                        <div class="row" style="flex-direction: column;">
                            <div class="col">
                                <div class="form-group">
                                    <label for="bgcolor">Cor Principal (Fundo e Destaques)</label>
                                    <div class="color-input-group">
                                        <input type="color" id="bgcolor_picker"
                                            value="<?php echo htmlspecialchars($data['bgcolor'] ?? '#921632'); ?>"
                                            oninput="document.getElementById('bgcolor').value = this.value">
                                        <input type="text" id="bgcolor" name="bgcolor"
                                            value="<?php echo htmlspecialchars($data['bgcolor'] ?? '#921632'); ?>"
                                            oninput="document.getElementById('bgcolor_picker').value = this.value.startsWith('#') ? this.value : '#' + this.value"
                                            placeholder="#HexColor">
                                    </div>
                                </div>
                            </div>
                            <div class="col">
                                <div class="form-group">
                                    <label for="bgcolor2">Cor Secundária (Fundo Inferior)</label>
                                    <div class="color-input-group">
                                        <input type="color" id="bgcolor2_picker"
                                            value="<?php echo htmlspecialchars($data['bgcolor2'] ?? '#0a0a0a'); ?>"
                                            oninput="document.getElementById('bgcolor2').value = this.value">
                                        <input type="text" id="bgcolor2" name="bgcolor2"
                                            value="<?php echo htmlspecialchars($data['bgcolor2'] ?? '#0a0a0a'); ?>"
                                            oninput="document.getElementById('bgcolor2_picker').value = this.value.startsWith('#') ? this.value : '#' + this.value"
                                            placeholder="#HexColor">
                                    </div>
                                </div>
                                <div class="col">
                                <div class="form-group">
                                    <label for="popcolor">Cor do Pop-up (Mensagem Especial)</label>
                                    <div class="color-input-group">
                                        <input type="color" id="popcolor_picker"
                                            value="<?php echo htmlspecialchars($data['popcolor'] ?? '#e71d4f'); ?>"
                                            oninput="document.getElementById('popcolor').value = this.value">
                                        <input type="text" id="popcolor" name="popcolor"
                                            value="<?php echo htmlspecialchars($data['popcolor'] ?? '#e71d4f'); ?>"
                                            oninput="document.getElementById('popcolor_picker').value = this.value.startsWith('#') ? this.value : '#' + this.value"
                                            placeholder="#HexColor">
                                    </div>
                                </div>
                            </div>
                        </div>
                        </div>
                    </div>

                    <!-- Imagens -->
                    <div class="section">
                        <div class="section-title">🖼️ Imagens</div>
                        <div class="row" style="flex-direction: column;">
                            <div class="col">
                                <div class="form-group">
                                    <label for="album_image">Foto do Player (Capa do Álbum)</label>
                                    <input type="file" id="album_image" name="album_image" accept="image/*">
                                    <div class="file-info">Atual:
                                        <?php echo htmlspecialchars($data['album_image'] ?? 'Padrão'); ?>
                                    </div>
                                </div>
                            </div>
                            <div class="col">
                                <div class="form-group">
                                    <label for="about_bg">Fundo "Sobre o Casal"</label>
                                    <input type="file" id="about_bg" name="about_bg" accept="image/*">
                                    <div class="file-info">Atual:
                                        <?php echo htmlspecialchars($data['about_bg'] ?? 'Padrão'); ?>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Música -->
                    <div class="section">
                        <div class="section-title">🎵 Música</div>
                        <div class="form-group">
                            <label for="music_title">Nome da Música</label>
                            <input type="text" id="music_title" name="music_title"
                                value="<?php echo htmlspecialchars($data['music_title']); ?>" required>
                        </div>
                        <div class="form-group">
                            <label for="music_artist">Artista / Dupla</label>
                            <input type="text" id="music_artist" name="music_artist"
                                value="<?php echo htmlspecialchars($data['music_artist']); ?>" required>
                        </div>
                        <div class="form-group">
                            <label for="music_file">Arquivo de Áudio (MP3)</label>
                            <input type="file" id="music_file" name="music_file" accept="audio/*">
                            <div class="file-info">Arquivo atual: <?php echo htmlspecialchars($data['music_file']); ?></div>
                        </div>
                    </div>

                    <!-- Mensagem -->
                    <div class="section">
                        <div class="section-title">💌 Mensagem Especial</div>
                        <div class="form-group">
                            <label for="special_message">Texto da Mensagem</label>
                            <textarea id="special_message" name="special_message"
                                required><?php echo htmlspecialchars($data['special_message']); ?></textarea>
                        </div>
                    </div>

                    <!-- Spinner (Roleta) -->
                    <div class="section">
                        <div class="section-title">🎡 Motivos para Amar (Roleta)</div>
                        <div class="form-group">
                            <label>Opções (Máximo 6 recomendadas)</label>
                            <?php
                            $options = $data['spin_options'] ?? [];
                            for ($i = 0; $i < 6; $i++):
                                $val = $options[$i] ?? '';
                                ?>
                                <input type="text" name="spin_options[]" value="<?php echo htmlspecialchars($val); ?>"
                                    placeholder="Opção <?php echo $i + 1; ?>" style="margin-bottom: 10px;">
                            <?php endfor; ?>
                        </div>
                    </div>

                    <!-- Skyview - O Céu de Vocês -->
                    <div class="section full-width">
                        <div class="section-title">✨ O Céu de Vocês (Skyview)</div>
                        <div class="row">
                            <div class="col">
                                <div class="form-group">
                                    <label for="sky_image">Imagem do Céu (Mapa Estelar)</label>
                                    <input type="file" id="sky_image" name="sky_image" accept="image/*">
                                    <div class="file-info">Atual:
                                        <?php echo htmlspecialchars($data['sky_image'] ?? 'Padrão'); ?>
                                    </div>
                                </div>
                            </div>
                            <div class="col">
                                <div class="form-group">
                                    <label for="sky_quote">Frase do Mapa</label>
                                    <input type="text" id="sky_quote" name="sky_quote"
                                        value="<?php echo htmlspecialchars($data['sky_quote'] ?? ''); ?>">
                                </div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col">
                                <div class="form-group">
                                    <label for="sky_location">Localização (Ex: GOIANÉSIA, GO, BRASIL)</label>
                                    <input type="text" id="sky_location" name="sky_location"
                                        value="<?php echo htmlspecialchars($data['sky_location'] ?? ''); ?>">
                                </div>
                            </div>
                            <div class="col">
                                <div class="form-group">
                                    <label for="sky_date">Data no Mapa (YYYY-MM-DD)</label>
                                    <input type="date" id="sky_date" name="sky_date"
                                        value="<?php echo htmlspecialchars($data['sky_date'] ?? ''); ?>">
                                </div>
                            </div>
                            <div class="col">
                                <div class="form-group">
                                    <label for="sky_time">Horário (Ex: 22:00)</label>
                                    <input type="time" id="sky_time" name="sky_time"
                                        value="<?php echo htmlspecialchars($data['sky_time'] ?? ''); ?>">
                                </div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col">
                                <div class="form-group">
                                    <label for="sky_latitude">Latitude (Ex: -15.32787ºS)</label>
                                    <input type="text" id="sky_latitude" name="sky_latitude"
                                        value="<?php echo htmlspecialchars($data['sky_latitude'] ?? ''); ?>">
                                </div>
                            </div>
                            <div class="col">
                                <div class="form-group">
                                    <label for="sky_longitude">Longitude (Ex: -49.1184ºW)</label>
                                    <input type="text" id="sky_longitude" name="sky_longitude"
                                        value="<?php echo htmlspecialchars($data['sky_longitude'] ?? ''); ?>">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Galeria de Fotos -->
                    <script src="assets/js/admin.js??v=1.0.0"></script>

                    <div class="section full-width">
                        <div class="section-title">📸 Galeria de Fotos (Álbum)</div>
                        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 20px;">Adicione imagens à
                            galeria. Cada imagem terá seu próprio título e descrição.</p>

                        <h3
                            style="font-size: 1.1rem; color: white; margin-top: 10px; margin-bottom: 10px; border-bottom: 1px solid var(--border-light); padding-bottom: 10px;">
                            Fotos Existentes</h3>

                        <div class="gallery-grid">
                            <?php if (!empty($data['album_data']['images'])): ?>
                                <?php foreach ($data['album_data']['images'] as $idx => $imgObj):
                                    $src = is_array($imgObj) ? $imgObj['src'] : $imgObj;
                                    $title = is_array($imgObj) ? ($imgObj['title'] ?? '') : '';
                                    $desc = is_array($imgObj) ? ($imgObj['description'] ?? '') : '';
                                    ?>
                                    <div class="gallery-card">
                                        <img src="<?php echo htmlspecialchars($src); ?>" class="gallery-card-img" alt="Foto">
                                        <div style="flex-grow: 1;">
                                            <input type="hidden" name="album_images[src][<?php echo $idx; ?>]"
                                                value="<?php echo htmlspecialchars($src); ?>">
                                            <label style="font-size: 0.85rem;">Título</label>
                                            <input type="text" name="album_images[title][<?php echo $idx; ?>]"
                                                value="<?php echo htmlspecialchars($title); ?>" placeholder="Título desta foto"
                                                style="margin-bottom: 10px;">

                                            <label style="font-size: 0.85rem;">Legenda/Descrição</label>
                                            <input type="text" name="album_images[description][<?php echo $idx; ?>]"
                                                value="<?php echo htmlspecialchars($desc); ?>" placeholder="Legenda desta foto">
                                        </div>
                                        <div class="gallery-card-actions">
                                            <div class="file-info" style="margin-top: 0; font-size: 0.75rem;">Imagem salva</div>
                                            <label class="checkbox-container">
                                                <input type="checkbox" name="album_images[delete][<?php echo $idx; ?>]" value="1">
                                                Deletar Foto
                                            </label>
                                        </div>
                                    </div>
                                <?php endforeach; ?>
                            <?php else: ?>
                                <p style="color: var(--text-muted); font-style: italic; display: block; width: 100%;">Nenhuma
                                    foto adicionada.</p>
                            <?php endif; ?>
                        </div>

                        <h3
                            style="font-size: 1.1rem; color: white; margin-top: 30px; margin-bottom: 10px; border-bottom: 1px solid var(--border-light); padding-bottom: 10px;">
                            Novas Fotos</h3>
                        <div class="gallery-grid" id="new-images-container"></div>
                        <button type="button" onclick="addImageField()" class="btn"
                            style="background: rgba(255,255,255,0.1); border: 1px dashed var(--border-light); margin-top: 20px; font-size: 0.95rem;">+
                            Adicionar Formulário de Foto</button>

                    </div>

                </div> <!-- Fim do grid do painel -->

                <button type="submit" class="btn"
                    style="margin-top: 20px; box-shadow: 0 10px 20px -5px rgba(231, 29, 79, 0.4);">Salvar
                    Alterações</button>
            </form>

        <?php endif; ?>

        <div
            style="text-align: center; padding: 20px 0 0 0; color: var(--text-muted, #777); font-size: 0.9rem; margin-top: 30px; border-top: 1px solid var(--border-light);">
            &copy; 2026 feito com ❤️ por <a href="https://github.com/andrefsantana" target="_blank"
                style="color: inherit; text-decoration: none; font-weight: bold;">André Santana</a>
        </div>
    </div>

</body>

</html>