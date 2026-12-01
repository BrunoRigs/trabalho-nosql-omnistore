db = db.getSiblingDB("omnistore_db");

function titulo(t) {
  print("\n" + "=".repeat(72));
  print(t);
  print("=".repeat(72));
}

function mostrar(rotulo, dados) {
  print("\n--- " + rotulo + " ---");
  print(JSON.stringify(dados, null, 2));
}

titulo("Q1 — Criação do banco omnistore_db, coleções e índices");

db.dropDatabase();

db.createCollection("produtos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nome", "categoria", "preco", "estoque"],
      properties: {
        nome: { bsonType: "string" },
        categoria: { bsonType: "string" },
        preco: { bsonType: "number", minimum: 0 },
        estoque: { bsonType: "number", minimum: 0 },
        tags: { bsonType: "array", items: { bsonType: "string" } },
        avaliacoes: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["usuario_id", "nota"],
            properties: { nota: { bsonType: "number", minimum: 1, maximum: 5 } }
          }
        }
      }
    }
  }
});

db.createCollection("usuarios", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nome", "email", "enderecos"],
      properties: {
        nome: { bsonType: "string" },
        email: { bsonType: "string" },
        enderecos: { bsonType: "array", minItems: 1 }
      }
    }
  }
});

db.createCollection("pedidos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["usuario_id", "data_pedido", "status", "itens", "valor_total"],
      properties: {
        status: { enum: ["pago", "enviado", "entregue", "cancelado"] },
        itens: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["produto_id", "quantidade", "preco_unitario"]
          }
        },
        valor_total: { bsonType: "number", minimum: 0 }
      }
    }
  }
});

db.produtos.createIndex({ categoria: 1 });
db.produtos.createIndex({ tags: 1 });
db.usuarios.createIndex({ email: 1 }, { unique: true });
db.pedidos.createIndex({ usuario_id: 1, data_pedido: -1 });

mostrar("Coleções criadas", db.getCollectionNames());
mostrar("Índices de produtos", db.produtos.getIndexes().map(i => i.name));
mostrar("Índices de usuarios", db.usuarios.getIndexes().map(i => i.name));
mostrar("Índices de pedidos", db.pedidos.getIndexes().map(i => i.name));

titulo("Q2 — Inserção da massa de dados");

const idU1 = new ObjectId(), idU2 = new ObjectId(), idU3 = new ObjectId(), idU4 = new ObjectId();
const idNotebook = new ObjectId(), idSmartphone = new ObjectId();
const idCamiseta = new ObjectId(), idJaqueta = new ObjectId();
const idDomCasmurro = new ObjectId(), idDDIA = new ObjectId();
const idP1 = new ObjectId(), idP2 = new ObjectId(), idP3 = new ObjectId(), idP4 = new ObjectId();

const endAna = {
  apelido: "Casa", logradouro: "Rua das Flores", numero: "100", bairro: "Centro",
  cidade: "Florianópolis", estado: "SC", cep: "88010-000", principal: true
};
const endBruno = {
  apelido: "Casa", logradouro: "Av. Paraná", numero: "850", bairro: "Batel",
  cidade: "Curitiba", estado: "PR", cep: "80420-000", principal: true
};
const endCarla = {
  apelido: "Casa", logradouro: "Rua Augusta", numero: "2200", bairro: "Consolação",
  cidade: "São Paulo", estado: "SP", cep: "01304-000", principal: true
};
const endDiego = {
  apelido: "Casa", logradouro: "Rua dos Andradas", numero: "420", bairro: "Centro Histórico",
  cidade: "Porto Alegre", estado: "RS", cep: "90020-000", principal: true
};

db.usuarios.insertMany([
  {
    _id: idU1, nome: "Ana Souza", email: "ana.souza@email.com", telefone: "(48) 99999-1111",
    data_cadastro: new Date("2025-11-03T10:00:00Z"),
    enderecos: [
      endAna,
      { apelido: "Trabalho", logradouro: "Av. Rio Branco", numero: "1500", bairro: "Centro",
        cidade: "Florianópolis", estado: "SC", cep: "88015-200", principal: false }
    ]
  },
  {
    _id: idU2, nome: "Bruno Lima", email: "bruno.lima@email.com", telefone: "(41) 98888-2222",
    data_cadastro: new Date("2025-12-15T14:20:00Z"),
    enderecos: [endBruno]
  },
  {
    _id: idU3, nome: "Carla Mendes", email: "carla.mendes@email.com", telefone: "(11) 97777-3333",
    data_cadastro: new Date("2026-01-08T09:30:00Z"),
    enderecos: [
      endCarla,
      { apelido: "Casa de praia", logradouro: "Rua do Mar", numero: "15", bairro: "Praia Grande",
        cidade: "Ubatuba", estado: "SP", cep: "11680-000", principal: false }
    ]
  },
  {
    _id: idU4, nome: "Diego Rocha", email: "diego.rocha@email.com", telefone: "(51) 96666-4444",
    data_cadastro: new Date("2026-02-01T18:45:00Z"),
    enderecos: [endDiego]
  }
]);

db.produtos.insertMany([
  {
    _id: idNotebook, sku: "ELE-NB-001", nome: "Notebook Gamer Vortex X", categoria: "Eletrônicos",
    marca: "TechNova", preco: 5499.90, estoque: 15,
    especificacoes: {
      processador: "Intel Core i7-13650HX",
      memoria_ram: "16GB",
      armazenamento: { tipo: "SSD NVMe", capacidade: "512GB" },
      tela_polegadas: 15.6,
      garantia_meses: 12
    },
    tags: ["gamer", "notebook", "promocao"],
    avaliacoes: [
      { usuario_id: idU1, usuario_nome: "Ana Souza", nota: 5,
        comentario: "Roda tudo no ultra, muito satisfeita.", data: new Date("2026-03-01T12:00:00Z") },
      { usuario_id: idU2, usuario_nome: "Bruno Lima", nota: 1,
        comentario: "Compre mais barato em www.promo-falsa.example", data: new Date("2026-03-05T16:10:00Z") }
    ]
  },
  {
    _id: idSmartphone, sku: "ELE-SP-002", nome: "Smartphone Orbit S5 5G", categoria: "Eletrônicos",
    marca: "Orbit", preco: 2899.00, estoque: 40,
    especificacoes: {
      processador: "Octa-core 2.8GHz",
      memoria_ram: "8GB",
      armazenamento: { tipo: "UFS 3.1", capacidade: "256GB" },
      tela_polegadas: 6.5,
      camera_mp: 50,
      bateria_mah: 5000,
      conectividade: ["5G", "Wi-Fi 6", "Bluetooth 5.3"]
    },
    tags: ["smartphone", "5g", "promocao"],
    avaliacoes: [
      { usuario_id: idU3, usuario_nome: "Carla Mendes", nota: 4,
        comentario: "Bateria dura o dia todo.", data: new Date("2026-03-10T08:40:00Z") }
    ]
  },

  {
    _id: idCamiseta, sku: "VES-CM-003", nome: "Camiseta Algodão Orgânico", categoria: "Vestuário",
    marca: "NordWear", preco: 79.90, estoque: 200,
    especificacoes: {
      tamanhos: ["P", "M", "G", "GG"],
      cor: "Azul Marinho",
      material: "100% algodão orgânico",
      genero: "Unissex",
      instrucoes_lavagem: "Lavar a 30°C, não usar alvejante"
    },
    tags: ["basico", "algodao", "promocao"],
    avaliacoes: [
      { usuario_id: idU2, usuario_nome: "Bruno Lima", nota: 5,
        comentario: "Tecido macio e bom caimento.", data: new Date("2026-02-20T19:00:00Z") }
    ]
  },
  {
    _id: idJaqueta, sku: "VES-JQ-004", nome: "Jaqueta Corta-Vento Impermeável", categoria: "Vestuário",
    marca: "Vento Sul", preco: 249.90, estoque: 60,
    especificacoes: {
      tamanhos: ["M", "G", "GG"],
      cor: "Preto",
      material: "Poliéster com membrana impermeável",
      genero: "Masculino",
      impermeavel: true
    },
    tags: ["inverno", "outdoor"],
    avaliacoes: []
  },

  {
    _id: idDomCasmurro, sku: "LIV-DC-005", nome: "Dom Casmurro", categoria: "Livros",
    marca: "Editora Clássicos", preco: 39.90, estoque: 120,
    especificacoes: {
      autor: "Machado de Assis",
      idioma: "Português",
      paginas: 256,
      ano_publicacao: 1899,
      formato: "Brochura"
    },
    tags: ["classico", "literatura-brasileira", "promocao"],
    avaliacoes: [
      { usuario_id: idU4, usuario_nome: "Diego Rocha", nota: 5,
        comentario: "Leitura obrigatória.", data: new Date("2026-02-25T21:15:00Z") }
    ]
  },
  {
    _id: idDDIA, sku: "LIV-DD-006", nome: "Designing Data-Intensive Applications", categoria: "Livros",
    marca: "O'Reilly Media", preco: 189.90, estoque: 35,
    especificacoes: {
      autor: "Martin Kleppmann",
      idioma: "Inglês",
      paginas: 616,
      ano_publicacao: 2017,
      formato: "Brochura"
    },
    tags: ["programacao", "bancos-de-dados", "tecnologia"],
    avaliacoes: [
      { usuario_id: idU1, usuario_nome: "Ana Souza", nota: 5,
        comentario: "Referência para quem estuda NoSQL.", data: new Date("2026-03-12T10:30:00Z") }
    ]
  }
]);

db.pedidos.insertMany([
  {
    _id: idP1, usuario_id: idU1, data_pedido: new Date("2026-02-10T13:45:00Z"),
    status: "entregue", forma_pagamento: "cartao_credito",
    itens: [
      { produto_id: idNotebook, nome: "Notebook Gamer Vortex X", quantidade: 1, preco_unitario: 5499.90 },
      { produto_id: idDDIA, nome: "Designing Data-Intensive Applications", quantidade: 1, preco_unitario: 189.90 }
    ],
    endereco_entrega: endAna,
    valor_total: 5689.80
  },
  {
    _id: idP2, usuario_id: idU2, data_pedido: new Date("2026-02-18T09:10:00Z"),
    status: "enviado", forma_pagamento: "pix",
    itens: [
      { produto_id: idCamiseta, nome: "Camiseta Algodão Orgânico", quantidade: 2, preco_unitario: 79.90 },
      { produto_id: idJaqueta, nome: "Jaqueta Corta-Vento Impermeável", quantidade: 1, preco_unitario: 249.90 }
    ],
    endereco_entrega: endBruno,
    valor_total: 409.70
  },
  {
    _id: idP3, usuario_id: idU3, data_pedido: new Date("2026-03-02T17:30:00Z"),
    status: "pago", forma_pagamento: "cartao_credito",
    itens: [
      { produto_id: idSmartphone, nome: "Smartphone Orbit S5 5G", quantidade: 1, preco_unitario: 2899.00 }
    ],
    endereco_entrega: endCarla,
    valor_total: 2899.00
  },
  {
    _id: idP4, usuario_id: idU4, data_pedido: new Date("2026-03-04T11:00:00Z"),
    status: "cancelado", forma_pagamento: "boleto",
    itens: [
      { produto_id: idDomCasmurro, nome: "Dom Casmurro", quantidade: 2, preco_unitario: 39.90 },
      { produto_id: idCamiseta, nome: "Camiseta Algodão Orgânico", quantidade: 1, preco_unitario: 79.90 }
    ],
    endereco_entrega: endDiego,
    valor_total: 159.70
  }
]);

mostrar("Contagem por coleção", {
  produtos: db.produtos.countDocuments(),
  usuarios: db.usuarios.countDocuments(),
  pedidos: db.pedidos.countDocuments()
});
mostrar("Categorias cadastradas", db.produtos.distinct("categoria"));

titulo("Q3 — Produtos da categoria Eletrônicos (nome e preço, sem _id)");

mostrar("Q3",
  db.produtos.find(
    { categoria: "Eletrônicos" },
    { nome: 1, preco: 1, _id: 0 }
  ).toArray()
);

titulo("Q4 — Filtros em campos de sub-documentos");

mostrar("4a) Eletrônicos com especificacoes.memoria_ram = 16GB",
  db.produtos.find(
    { categoria: "Eletrônicos", "especificacoes.memoria_ram": "16GB" },
    { nome: 1, "especificacoes.memoria_ram": 1, _id: 0 }
  ).toArray()
);

mostrar("4b) Livros em Português (especificacoes.idioma)",
  db.produtos.find(
    { categoria: "Livros", "especificacoes.idioma": "Português" },
    { nome: 1, "especificacoes.autor": 1, "especificacoes.idioma": 1, _id: 0 }
  ).toArray()
);

mostrar("4c) Sub-documento aninhado em 2 níveis: armazenamento.tipo = SSD NVMe",
  db.produtos.find(
    { "especificacoes.armazenamento.tipo": "SSD NVMe" },
    { nome: 1, "especificacoes.armazenamento": 1, _id: 0 }
  ).toArray()
);

titulo("Q5 — Tag + faixa de preço");

mostrar("5a) tag 'promocao' E preco < 3000 ($and + $lt)",
  db.produtos.find(
    { $and: [ { tags: "promocao" }, { preco: { $lt: 3000 } } ] },
    { nome: 1, preco: 1, tags: 1, _id: 0 }
  ).toArray()
);

mostrar("5b) tags em ['inverno','gamer'] E preco <= 6000 ($in + $lte)",
  db.produtos.find(
    { tags: { $in: ["inverno", "gamer"] }, preco: { $lte: 6000 } },
    { nome: 1, preco: 1, tags: 1, _id: 0 }
  ).toArray()
);

titulo("Q6 — Quantidade, preço médio e valor total em estoque por categoria");

mostrar("Q6",
  db.produtos.aggregate([
    {
      $group: {
        _id: "$categoria",
        quantidade_produtos: { $sum: 1 },
        preco_medio: { $avg: "$preco" },
        valor_total_estoque: { $sum: { $multiply: ["$preco", "$estoque"] } }
      }
    },
    {
      $project: {
        _id: 0,
        categoria: "$_id",
        quantidade_produtos: 1,
        preco_medio: { $round: ["$preco_medio", 2] },
        valor_total_estoque: { $round: ["$valor_total_estoque", 2] }
      }
    },
    { $sort: { valor_total_estoque: -1 } }
  ]).toArray()
);

titulo("Q7 — Atualização do Notebook Gamer Vortex X");

mostrar("ANTES",
  db.produtos.findOne(
    { _id: idNotebook },
    { nome: 1, preco: 1, desconto_percentual: 1, avaliacoes: 1, _id: 0 }
  )
);

const resultado7 = db.produtos.updateOne(
  { _id: idNotebook },
  {
    $set: {
      preco: 4949.91,
      desconto_percentual: 10
    },
    $push: {
      avaliacoes: {
        usuario_id: idU3, usuario_nome: "Carla Mendes", nota: 4,
        comentario: "Ótimo desempenho, só esquenta um pouco.", data: new Date()
      }
    }
  }
);
mostrar("Resultado do update", {
  matchedCount: resultado7.matchedCount,
  modifiedCount: resultado7.modifiedCount
});

mostrar("DEPOIS",
  db.produtos.findOne(
    { _id: idNotebook },
    { nome: 1, preco: 1, desconto_percentual: 1, avaliacoes: 1, _id: 0 }
  )
);

titulo("Q8 — Remoções");

mostrar("8a) ANTES — avaliações do notebook",
  db.produtos.findOne({ _id: idNotebook }, { nome: 1, avaliacoes: 1, _id: 0 })
);

const resultado8a = db.produtos.updateOne(
  { _id: idNotebook },
  { $pull: { avaliacoes: { usuario_id: idU2 } } }
);
mostrar("8a) Resultado do $pull", { modifiedCount: resultado8a.modifiedCount });

mostrar("8a) DEPOIS — avaliações do notebook",
  db.produtos.findOne({ _id: idNotebook }, { nome: 1, avaliacoes: 1, _id: 0 })
);

mostrar("8b) ANTES — pedidos cancelados",
  db.pedidos.find({ status: "cancelado" }, { status: 1, valor_total: 1 }).toArray()
);
mostrar("8b) ANTES — total de pedidos", db.pedidos.countDocuments());

const resultado8b = db.pedidos.deleteOne({ _id: idP4, status: "cancelado" });
mostrar("8b) Resultado do deleteOne", { deletedCount: resultado8b.deletedCount });

mostrar("8b) DEPOIS — pedidos cancelados",
  db.pedidos.find({ status: "cancelado" }).toArray()
);
mostrar("8b) DEPOIS — total de pedidos", db.pedidos.countDocuments());

titulo("Q9 — Produto de categoria inédita (Alimentos)");

mostrar("Categorias ANTES", db.produtos.distinct("categoria"));

db.produtos.insertOne({
  sku: "ALI-GR-007", nome: "Granola Artesanal sem Açúcar 500g", categoria: "Alimentos",
  marca: "Campo Verde", preco: 24.90, estoque: 80,
  data_validade: new Date("2027-06-30T00:00:00Z"),
  tabela_nutricional: {
    porcao: "40g", calorias_kcal: 160, carboidratos_g: 24, proteinas_g: 5,
    gorduras_totais_g: 5, fibras_g: 4, sodio_mg: 10
  },
  alergenicos: ["castanhas", "aveia (pode conter glúten)"],
  tags: ["saudavel", "sem-acucar", "vegano"],
  avaliacoes: []
});

mostrar("Categorias DEPOIS", db.produtos.distinct("categoria"));
mostrar("Produto inserido",
  db.produtos.findOne({ categoria: "Alimentos" }, { _id: 0 })
);

print("\n--- Bônus 1: tentativa de inserir preco como texto ---");
try {
  db.produtos.insertOne({ nome: "Produto inconsistente", categoria: "Alimentos", preco: "barato", estoque: 10 });
  print("ATENÇÃO: o documento foi aceito (não deveria).");
} catch (e) {
  print("Erro esperado (validação de esquema): " + e.message);
}

print("\n--- Bônus 2: campo com nome divergente não é rejeitado ---");
const idTemp = new ObjectId();
db.produtos.insertOne({
  _id: idTemp, nome: "Notebook com campo digitado errado", categoria: "Eletrônicos",
  preco: 3000, estoque: 1,
  especificacoes: { memoriaRam: "16GB" }
});
mostrar("Busca por especificacoes.memoria_ram = 16GB (o documento errado NÃO aparece)",
  db.produtos.find(
    { categoria: "Eletrônicos", "especificacoes.memoria_ram": "16GB" },
    { nome: 1, _id: 0 }
  ).toArray()
);
db.produtos.deleteOne({ _id: idTemp });

titulo("RESUMO FINAL");
mostrar("Documentos por coleção", {
  produtos: db.produtos.countDocuments(),
  usuarios: db.usuarios.countDocuments(),
  pedidos: db.pedidos.countDocuments()
});
