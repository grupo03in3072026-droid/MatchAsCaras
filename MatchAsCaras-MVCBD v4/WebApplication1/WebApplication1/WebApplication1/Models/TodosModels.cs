using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Net.NetworkInformation;

namespace WebApplication1.Models
{
    // ============================================
    // USUÁRIOS
    // ============================================

    [Table("Usuario")]
    public class Usuario
    {
        [Key]
        public int id_usuario { get; set; }

        [Required]
        [MaxLength(150)]
        public string email { get; set; }

        [Required]
        [MaxLength(255)]
        public string senha { get; set; }

        [Required]
        [MaxLength(50)]
        public string tipoUsuario { get; set; }

        public DateTime dataCriacao { get; set; } = DateTime.Now;
    }

    [Table("Candidato")]
    public class Candidato
    {
        [Key]
        public int id_candidato { get; set; }

        [MaxLength(14)]
        public string cpf { get; set; }

        [MaxLength(100)]
        public string nome { get; set; }

        [MaxLength(20)]
        public string telefone { get; set; }

        [MaxLength(200)]
        public string endereco { get; set; }

        public DateTime? dt_nasc { get; set; }

        [ForeignKey("Usuario")]
        public int? id_usuario { get; set; }
        public virtual Usuario Usuario { get; set; }

        // Navegações de volta
        public virtual ICollection<Candidatura> Candidaturas { get; set; }
        public virtual ICollection<Conversa> Conversas { get; set; }

    }

    [Table("Empresa")]
    public class Empresa
    {
        [Key]
        public int id { get; set; }

        [MaxLength(18)]
        public string cnpj { get; set; }

        [MaxLength(150)]
        public string razao_social { get; set; }

        [MaxLength(150)]
        public string nome_fantasia { get; set; }

        [MaxLength(200)]
        public string sede { get; set; }

        [ForeignKey("Usuario")]
        public int? id_usuario { get; set; }
        public virtual Usuario Usuario { get; set; }

        // Navegações de volta
        public virtual ICollection<Vaga> Vagas { get; set; }
        public virtual ICollection<Conversa> Conversas { get; set; }

    }

    [Table("candidato_historico")]
    public class CandidatoHistorico
    {
        [Key]
        public int id { get; set; }

        public int id_candidato { get; set; }

        [MaxLength(150)]
        public string titulo { get; set; }

        [MaxLength(100)]
        public string tipo_aprendizelo { get; set; }

        [MaxLength(500)]
        public string descricao { get; set; }
    }

    // ============================================
    // VAGAS
    // ============================================

    [Table("Vaga")]
    public class Vaga
    {
        [Key]
        public int id { get; set; }

        [Required]
        [MaxLength(150)]
        public string titulo_da_vaga { get; set; }

        public string? descricao { get; set; }          
        public string? status { get; set; } 
        public DateTime? dt_hr { get; set; }
        public string? endereco { get; set; }           
        public string? tipo_de_trabalho { get; set; }    
        public string? uri_ESCO { get; set; }           
        public int? Area_Trabalho { get; set; }
        public int? EmpresaId { get; set; }
        [NotMapped]
        public List<Habilidade> habilidades { get; set; }
    }

    [Table("Tipo_de_Contrato")]
    public class TipoContrato
    {
        [Key]
        public int id { get; set; }

        [Required]
        [MaxLength(50)]
        public string tipo { get; set; }
    }

    [Table("OcupacoesCBO")]
    public class OcupacoesCBO
    {
        [Key]
        public int codigo { get; set; }

        [Required]
        [MaxLength(150)]
        public string titulo { get; set; }
    }

    [Table("Area_Trabalho")]
    public class AreaTrabalho
    {
        [Key]
        public int code_area { get; set; }

        [Required]
        [MaxLength(100)]
        public string nome_area { get; set; }

        [MaxLength(100)]
        public string AreaName { get; set; }

        [MaxLength(500)]
        public string Description { get; set; }
    }

    // ============================================
    // HABILIDADES
    // ============================================

    [Table("Habilidade")]
    public class Habilidade
    {
        [Key]
        [MaxLength(200)]
        public string conceptUri { get; set; }

        [Required]
        [MaxLength(150)]
        public string nome { get; set; }

        [MaxLength(50)]
        public string tipo_de_skill { get; set; }

        [MaxLength(50)]
        public string conceptType { get; set; }

        [MaxLength(50)]
        public string skillType { get; set; }

        public int? statusLevel { get; set; }

        [MaxLength(500)]
        public string attributes { get; set; }

        [MaxLength(1000)]
        public string hiddenLabels { get; set; }

        [MaxLength(50)]
        public string status { get; set; }

        public DateTime? modifiedDate { get; set; }

        [MaxLength(500)]
        public string scopeNote { get; set; }

        [MaxLength(1000)]
        public string definition { get; set; }

        [MaxLength(100)]
        public string inScheme { get; set; }

        [MaxLength(1000)]
        public string description { get; set; }
    }

    [Table("OcupacaoESCO")]
    public class OcupacaoESCO
    {
        [Key]
        [MaxLength(200)]
        public string conceptId { get; set; }

        [MaxLength(50)]
        public string code { get; set; }

        [MaxLength(200)]
        public string preferredLabel { get; set; }

        public int? Area_Trabalho { get; set; }

        [MaxLength(50)]
        public string conceptType { get; set; }

        public bool isGroup { get; set; }

        [MaxLength(500)]
        public string altLabels { get; set; }

        [MaxLength(500)]
        public string hiddenLabels { get; set; }

        [MaxLength(50)]
        public string status { get; set; }

        public DateTime? modifiedDate { get; set; }

        [MaxLength(500)]
        public string requiredProtectionNote { get; set; }

        [MaxLength(500)]
        public string scopeNote { get; set; }

        [MaxLength(1000)]
        public string definition { get; set; }

        [MaxLength(100)]
        public string inScheme { get; set; }
    }

    // ============================================
    // TABELAS DE RELACIONAMENTO
    // ============================================

    [Table("Area_Habilidade")]
    public class AreaHabilidade
    {
        [Key] // <-- ADICIONADO
        public int id { get; set; } // <-- ADICIONADO

        [MaxLength(200)]
        public string skillUri { get; set; }

        public int AreaCode { get; set; }
    }

    [Table("ESCO_Ocupacao_Habilidade")]
    public class ESCOOcupacaoHabilidade
    {
        [Key] // <-- ADICIONADO
        public int id { get; set; } // <-- ADICIONADO

        [MaxLength(200)]
        public string occupationUri { get; set; }

        [MaxLength(200)]
        public string skillUri { get; set; }

        [MaxLength(50)]
        public string relationType { get; set; }

        [MaxLength(200)]
        public string occupationLabel { get; set; }

        [MaxLength(50)]
        public string skillType { get; set; }

        [MaxLength(200)]
        public string skillLabel { get; set; }
    }

    [Table("Habilidade_Vaga")]
    public class HabilidadeVaga
    {
        [Key] // <-- ADICIONADO
        public int id { get; set; } // <-- ADICIONADO

        public int id_vaga { get; set; }

        [MaxLength(200)]
        public string id_habilidade { get; set; }

        [MaxLength(50)]
        public string nivel_exigencia { get; set; }
    }

    [Table("SKILL_CURRICULO")]
    public class SkillCurriculo
    {
        [Key] // <-- ADICIONADO
        public int id { get; set; } // <-- ADICIONADO

        public int id_curriculo { get; set; }

        [MaxLength(200)]
        public string id_habilidade { get; set; }

        [MaxLength(50)]
        public string nivel_habilidade { get; set; }
    }
    // ============================================
    // CURRÍCULO
    // ============================================

    [Table("Curriculo")]
    public class Curriculo
    {
        [Key]
        public int id_curriculo { get; set; }

        public int id_candidato { get; set; }

        public DateTime? dt_hr { get; set; }
    }

    // ============================================
    // PROCESSO SELETIVO
    // ============================================

    [Table("Candidatura")]
    public class Candidatura
    {
        [Key]
        public int id { get; set; }

        public int id_vaga { get; set; }

        public int id_candidato { get; set; }

        public DateTime dt_candidatura { get; set; } = DateTime.Now;

        [MaxLength(50)]
        public string status { get; set; } = "Enviada";

        public DateTime? dt_atualizacao { get; set; }
    }

    [Table("Entrevista")]
    public class Entrevista
    {
        [Key]
        public int id { get; set; }

        public int id_candidatura { get; set; }

        public DateTime? dt_marcada { get; set; }

        [MaxLength(50)]
        public string status { get; set; }
    }

    // ============================================
    // MENSAGENS
    // ============================================

    [Table("Conversas")]
    public class Conversa
    {
        [Key]
        public int id_conversa { get; set; }

        public int id_empresa { get; set; }

        public int id_candidato { get; set; }

        public DateTime dataCriacao { get; set; } = DateTime.Now;
    }

    [Table("Mensagem")]
    public class Mensagem
    {
        [Key]
        public int mensagemID { get; set; }

        public int conversaID { get; set; }

        public int remetenteID { get; set; }

        [MaxLength(2000)]
        public string conteudo { get; set; }

        public DateTime dataEnvio { get; set; } = DateTime.Now;
    }
}