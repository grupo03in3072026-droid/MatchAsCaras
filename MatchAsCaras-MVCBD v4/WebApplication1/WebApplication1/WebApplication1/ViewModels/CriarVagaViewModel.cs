using System.ComponentModel.DataAnnotations;

namespace WebApplication1.ViewModels
{
    public class CriarVagaViewModel
    {
        [Required(ErrorMessage = "Informe o título da vaga.")]
        public string Titulo { get; set; }

        public string? Area { get; set; }
        public string? Departamento { get; set; }
        public string? Tipo { get; set; }
        public string? Nivel { get; set; }
        public int NumVagas { get; set; } = 1;

        public string? Modalidade { get; set; }
        public string? Cidade { get; set; }
        public string? Bairro { get; set; }

        public decimal? SalarioMin { get; set; }
        public DateTime? Prazo { get; set; }

        [Required(ErrorMessage = "Informe a descrição da vaga.")]
        public string Descricao { get; set; }

        public List<string>? Requisitos { get; set; }
        public List<string>? Diferenciais { get; set; }

        public bool Termos { get; set; }
    }
}