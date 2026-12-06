using Microsoft.EntityFrameworkCore;
using WebApplication1.Models;

namespace WebApplication1.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        // Usuários
        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Candidato> Candidatos { get; set; }
        public DbSet<Empresa> Empresas { get; set; }
        public DbSet<CandidatoHistorico> CandidatoHistoricos { get; set; }

        // Vagas
        public DbSet<Vaga> Vagas { get; set; }
        public DbSet<TipoContrato> TiposContrato { get; set; }
        public DbSet<OcupacoesCBO> OcupacoesCBOs { get; set; }
        public DbSet<AreaTrabalho> AreasTrabalho { get; set; }

        // Habilidades
        public DbSet<Habilidade> Habilidades { get; set; }
        public DbSet<OcupacaoESCO> OcupacoesESCO { get; set; }

        // Relacionamentos
        public DbSet<AreaHabilidade> AreasHabilidade { get; set; }
        public DbSet<ESCOOcupacaoHabilidade> ESCOOcupacaoHabilidades { get; set; }
        public DbSet<HabilidadeVaga> HabilidadesVaga { get; set; }
        public DbSet<SkillCurriculo> SkillsCurriculo { get; set; }

        // Currículo
        public DbSet<Curriculo> Curriculos { get; set; }

        // Processo Seletivo
        public DbSet<Candidatura> Candidaturas { get; set; }
        public DbSet<Entrevista> Entrevistas { get; set; }

        // Mensagens
        public DbSet<Conversa> Conversas { get; set; }
        public DbSet<Mensagem> Mensagens { get; set; }
    }
}