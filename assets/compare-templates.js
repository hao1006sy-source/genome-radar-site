/* Genome Radar V2.1 · 七种专业科研对比模板与单位标准化 */
(function(global) {
  'use strict';

  var TEMPLATES = {
    genome_assembly: {
      id: 'genome_assembly',
      name: 'A. 基因组组装',
      metrics: [
        { id: 'species', label: '研究物种', comparable: false },
        { id: 'material', label: '研究材料', comparable: false },
        { id: 'ploidy', label: '染色体倍性', comparable: false },
        { id: 'platform', label: '测序平台', comparable: false },
        { id: 'depth', label: '测序深度 (×)', comparable: true, unit: '×' },
        { id: 'assembler', label: '组装软件及版本', comparable: false },
        { id: 'genome_size', label: '基因组大小', comparable: true, unit: 'Mb', kind: 'size' },
        { id: 'contig_n50', label: 'Contig N50', comparable: true, unit: 'Mb', kind: 'size' },
        { id: 'scaffold_n50', label: 'Scaffold N50', comparable: true, unit: 'Mb', kind: 'size' },
        { id: 'busco', label: 'BUSCO 完整度 (%)', comparable: true, unit: '%', note: '须核对数据库及版本一致方可横向比较' },
        { id: 'busco_db', label: 'BUSCO 数据库及版本', comparable: false },
        { id: 'qv', label: 'QV', comparable: true, unit: '' },
        { id: 'chr_count', label: '染色体数量', comparable: true, unit: '' },
        { id: 'anchor_rate', label: '染色体锚定率 (%)', comparable: true, unit: '%' },
        { id: 'telomere', label: '端粒完整性', comparable: false },
        { id: 'centromere', label: '着丝粒完整性', comparable: false },
        { id: 'gene_count', label: '基因注释数量', comparable: true, unit: '' },
        { id: 'data_url', label: '数据公开地址', comparable: false }
      ]
    },
    pangenome: {
      id: 'pangenome',
      name: 'B. 泛基因组',
      metrics: [
        { id: 'species', label: '研究物种', comparable: false },
        { id: 'sample_size', label: '样本规模', comparable: true, unit: '' },
        { id: 'sample_source', label: '样本来源', comparable: false },
        { id: 'assembly_strategy', label: '单样本组装策略', comparable: false },
        { id: 'pan_tool', label: '泛基因组构建工具', comparable: false },
        { id: 'graph_model', label: '图基因组模型', comparable: false },
        { id: 'core_genes', label: '核心基因数量', comparable: true, unit: '' },
        { id: 'dispensable_genes', label: '可变基因数量', comparable: true, unit: '' },
        { id: 'private_genes', label: '特异基因数量', comparable: true, unit: '' },
        { id: 'sv_count', label: '结构变异数量及类型', comparable: true, unit: '' },
        { id: 'pav_cnv', label: 'PAV / CNV', comparable: false },
        { id: 'trait_assoc', label: '性状关联', comparable: false },
        { id: 'findings', label: '主要研究发现', comparable: false }
      ]
    },
    gwas_population: {
      id: 'gwas_population',
      name: 'C. GWAS 与群体遗传学',
      metrics: [
        { id: 'species', label: '研究物种', comparable: false },
        { id: 'pop_size', label: '群体规模', comparable: true, unit: '' },
        { id: 'pop_structure', label: '群体结构', comparable: false },
        { id: 'traits', label: '目标性状', comparable: false },
        { id: 'snp_count', label: 'SNP 数量', comparable: true, unit: '' },
        { id: 'genotype_source', label: '基因型数据来源', comparable: false },
        { id: 'stat_model', label: '统计模型', comparable: false },
        { id: 'threshold', label: '显著性阈值', comparable: false },
        { id: 'loci', label: '显著关联位点', comparable: false },
        { id: 'candidate_genes', label: '候选基因', comparable: false },
        { id: 'effect_size', label: '效应值', comparable: false },
        { id: 'validation', label: '功能验证', comparable: false },
        { id: 'limitations', label: '研究局限', comparable: false }
      ]
    },
    epigenomics: {
      id: 'epigenomics',
      name: 'D. 表观基因组学',
      metrics: [
        { id: 'species', label: '研究物种', comparable: false },
        { id: 'tissue_cell', label: '组织与细胞类型', comparable: false },
        { id: 'treatment', label: '实验处理', comparable: false },
        { id: 'replicates', label: '生物学重复', comparable: true, unit: '' },
        { id: 'seq_tech', label: '测序技术', comparable: false },
        { id: 'mod_type', label: '表观修饰类型', comparable: false },
        { id: 'reg_elements', label: '调控元件', comparable: false },
        { id: 'dmr', label: '差异修饰区域', comparable: false },
        { id: 'target_genes', label: '目标基因', comparable: false },
        { id: 'mechanism', label: '调控机制', comparable: false },
        { id: 'validation', label: '验证实验', comparable: false }
      ]
    },
    functional_genomics: {
      id: 'functional_genomics',
      name: 'E. 功能基因组学',
      metrics: [
        { id: 'species', label: '研究物种', comparable: false },
        { id: 'target_gene', label: '目标基因', comparable: false },
        { id: 'material', label: '实验材料', comparable: false },
        { id: 'trait', label: '目标性状', comparable: false },
        { id: 'methods', label: '实验方法', comparable: false },
        { id: 'control', label: '对照设置', comparable: false },
        { id: 'editing', label: '基因编辑策略', comparable: false },
        { id: 'phenotype', label: '表型变化', comparable: false },
        { id: 'quant_results', label: '定量结果', comparable: false },
        { id: 'mechanism', label: '分子调控机制', comparable: false },
        { id: 'validation', label: '功能验证', comparable: false },
        { id: 'limitations', label: '研究局限', comparable: false }
      ]
    },
    single_cell_spatial: {
      id: 'single_cell_spatial',
      name: 'F. 单细胞与空间组学',
      metrics: [
        { id: 'species', label: '研究物种', comparable: false },
        { id: 'tissue', label: '组织来源', comparable: false },
        { id: 'platform', label: '技术平台', comparable: false },
        { id: 'sample_count', label: '样本数量', comparable: true, unit: '' },
        { id: 'cell_count', label: '细胞数量', comparable: true, unit: '' },
        { id: 'cell_types', label: '细胞类型', comparable: false },
        { id: 'markers', label: 'Marker 基因', comparable: false },
        { id: 'clustering', label: '聚类与注释方法', comparable: false },
        { id: 'pseudotime', label: '拟时序分析', comparable: false },
        { id: 'resolution', label: '空间分辨率', comparable: false },
        { id: 'findings', label: '核心生物学发现', comparable: false }
      ]
    },
    general_review: {
      id: 'general_review',
      name: 'G. 通用文献综述',
      metrics: [
        { id: 'question', label: '科学问题', comparable: false },
        { id: 'object', label: '研究对象', comparable: false },
        { id: 'material', label: '实验材料', comparable: false },
        { id: 'design', label: '研究设计', comparable: false },
        { id: 'methods', label: '研究方法', comparable: false },
        { id: 'findings', label: '核心发现', comparable: false },
        { id: 'quant', label: '定量结果', comparable: false },
        { id: 'innovation', label: '创新点', comparable: false },
        { id: 'limitations', label: '局限性', comparable: false },
        { id: 'data_avail', label: '数据可用性', comparable: false },
        { id: 'inspiration', label: '对个人研究的启示', comparable: false }
      ]
    }
  };

  function toMb(rawVal) {
    var m = String(rawVal || '').match(/([\d.]+)\s*(gb|mb|kb|bp)?/i);
    if (!m) return null;
    var num = parseFloat(m[1]);
    if (isNaN(num)) return null;
    var u = (m[2] || 'mb').toLowerCase();
    if (u === 'gb') return +(num * 1024).toFixed(3);
    if (u === 'kb') return +(num / 1024).toFixed(4);
    if (u === 'bp') return +(num / (1024 * 1024)).toFixed(6);
    return num;
  }

  var api = { TEMPLATES: TEMPLATES, toMb: toMb };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.GenomeCompareTemplates = api;
})(typeof window !== 'undefined' ? window : globalThis);
