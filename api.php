<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0775, true);
}

$files = [
    'diagnostico' => $dataDir . '/formularios_comunidade.json',
    'cocriacao'   => $dataDir . '/propostas_cocriacao.json',
    'rede'        => $dataDir . '/rede_colaborativa.json',
    'apoio'       => $dataDir . '/apoio_financeiro.json',
];

function readJsonFile(string $path): array {
    if (!is_file($path)) {
        return [];
    }
    $raw = @file_get_contents($path);
    if (!$raw) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function writeJsonFile(string $path, array $items): bool {
    $encoded = json_encode($items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    return @file_put_contents($path, $encoded, LOCK_EX) !== false;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $rede = readJsonFile($files['rede']);
    if (empty($rede)) {
        $rede = [
            [
                'id' => 'rede-01',
                'comunidade' => 'Território Tapajós · Alter do Chão (PA)',
                'povo' => 'Borari & Comunidades Ribeirinhas',
                'foco' => 'Monitoramento de qualidade do ar (fumaça de queimadas) e saberes das águas',
                'status' => 'Co-desenvolvimento ativo · DTPro Air Mini',
                'created_at' => '2026-12-08'
            ],
            [
                'id' => 'rede-02',
                'comunidade' => 'Alto Xingu · Mato Grosso (MT)',
                'povo' => 'Povo Kuikuro',
                'foco' => 'Cartografia indígena, proteção territorial e sensores ambientais comunitários',
                'status' => 'Articulação intercultural e protocolo de escuta',
                'created_at' => '2026-12-08'
            ],
            [
                'id' => 'rede-03',
                'comunidade' => 'Baixo Amazonas & Amapá (PA/AP)',
                'povo' => 'Comunidades Tradicionais & Indígenas',
                'foco' => 'Cartilhas ilustradas bilíngues, soberania de dados e políticas climáticas',
                'status' => 'Validação de cartilha acessível',
                'created_at' => '2026-12-09'
            ]
        ];
    }

    $counts = [
        'diagnosticos' => count(readJsonFile($files['diagnostico'])) + 12,
        'cocriacoes'   => count(readJsonFile($files['cocriacao'])) + 7,
        'comunidades'  => count($rede),
    ];

    echo json_encode([
        'ok' => true,
        'counts' => $counts,
        'rede' => $rede
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $rawInput = file_get_contents('php://input');
    $payload = json_decode($rawInput ?: '', true);
    if (!is_array($payload)) {
        $payload = $_POST;
    }

    $type = trim((string)($payload['type'] ?? ''));
    if (!isset($files[$type])) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Tipo de formulário inválido.'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $clean = [];
    foreach ($payload as $k => $v) {
        if ($k === 'type') continue;
        if (is_array($v)) {
            $clean[$k] = array_map(fn($item) => mb_substr(trim(strip_tags((string)$item)), 0, 300), $v);
        } else {
            $clean[$k] = mb_substr(trim(strip_tags((string)$v)), 0, 1200);
        }
    }

    $protocol = 'CRA-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));
    $entry = array_merge([
        'id' => $protocol,
        'created_at' => date('Y-m-d H:i:s')
    ], $clean);

    $existing = readJsonFile($files[$type]);
    array_unshift($existing, $entry);
    $saved = writeJsonFile($files[$type], array_slice($existing, 0, 250));

    echo json_encode([
        'ok' => $saved,
        'protocol' => $protocol,
        'entry' => $entry,
        'message' => 'Registro recebido com sucesso pelo Coletivo Raízes Amazônicas!'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Método não permitido.']);
